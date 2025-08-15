from flask import Flask, request, jsonify, session, send_file, abort, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import bcrypt
import jwt
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
import json
from functools import wraps
import io
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-here')
CORS(app, supports_credentials=True)

# MongoDB connection
client = MongoClient(os.getenv('MONGODB_URI', 'mongodb://localhost:27017/'))
db = client['event_management']

# Collections
users_collection = db['users']
events_collection = db['events']
bookings_collection = db['bookings']

# JWT Configuration
JWT_SECRET = os.getenv('JWT_SECRET', 'your-jwt-secret-key')
JWT_ALGORITHM = 'HS256'

def generate_token(user_id, role):
    payload = {
        'user_id': str(user_id),
        'role': role,
        'exp': datetime.utcnow() + timedelta(days=1)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def require_auth(f):
    @wraps(f)
    def require_auth_decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'No token provided'}), 401
        token = token.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Invalid token'}), 401
        request.user = payload
        return f(*args, **kwargs)
    return require_auth_decorated

def require_admin(f):
    @wraps(f)
    def require_admin_decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'No token provided'}), 401
        token = token.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Invalid token'}), 401
        if payload.get('role') != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        request.user = payload
        return f(*args, **kwargs)
    return require_admin_decorated

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if user already exists
    existing_user = users_collection.find_one({'email': data['email']})
    if existing_user:
        return jsonify({'error': 'User already exists'}), 400
    
    # Hash password
    hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
    
    # Create user
    user = {
        'name': data['name'],
        'email': data['email'],
        'password': hashed_password,
        'role': 'customer',
        'created_at': datetime.utcnow()
    }
    
    result = users_collection.insert_one(user)
    user['_id'] = str(result.inserted_id)
    del user['password']
    
    token = generate_token(result.inserted_id, 'customer')
    
    return jsonify({
        'message': 'User registered successfully',
        'user': user,
        'token': token
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    user = users_collection.find_one({'email': data['email']})
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if not bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    user['_id'] = str(user['_id'])
    del user['password']
    
    token = generate_token(user['_id'], user['role'])
    
    return jsonify({
        'message': 'Login successful',
        'user': user,
        'token': token
    })

@app.route('/api/admin/register', methods=['POST'])
def admin_register():
    data = request.get_json()
    
    # Check if admin already exists
    existing_admin = users_collection.find_one({'email': data['email']})
    if existing_admin:
        return jsonify({'error': 'Admin already exists'}), 400
    
    # Hash password
    hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
    
    # Create admin
    admin = {
        'name': data['name'],
        'email': data['email'],
        'password': hashed_password,
        'role': 'admin',
        'created_at': datetime.utcnow()
    }
    
    result = users_collection.insert_one(admin)
    admin['_id'] = str(result.inserted_id)
    del admin['password']
    
    token = generate_token(result.inserted_id, 'admin')
    
    return jsonify({
        'message': 'Admin registered successfully',
        'admin': admin,
        'token': token
    }), 201

@app.route('/api/events', methods=['GET'])
def get_events():
    events = list(events_collection.find({'status': 'active'}))
    for event in events:
        event['_id'] = str(event['_id'])
        event['date'] = event['date'].isoformat() if isinstance(event['date'], datetime) else event['date']
    
    return jsonify(events)

@app.route('/api/events/<event_id>', methods=['GET'])
def get_event(event_id):
    try:
        event = events_collection.find_one({'_id': ObjectId(event_id)})
        if not event:
            return jsonify({'error': 'Event not found'}), 404
        
        event['_id'] = str(event['_id'])
        event['date'] = event['date'].isoformat() if isinstance(event['date'], datetime) else event['date']
        
        return jsonify(event)
    except:
        return jsonify({'error': 'Invalid event ID'}), 400

@app.route('/api/admin/events', methods=['GET'])
@require_admin
def get_admin_events():
    # Return only events created by the authenticated admin
    admin_id = request.user['user_id']
    events = list(events_collection.find({'created_by': admin_id}))
    for event in events:
        event['_id'] = str(event['_id'])
        event['date'] = event['date'].isoformat() if isinstance(event['date'], datetime) else event['date']
    return jsonify(events)

@app.route('/api/admin/events', methods=['POST'])
@require_admin
def create_event():
    data = request.get_json()
    
    event = {
        'title': data['title'],
        'description': data['description'],
        'date': datetime.fromisoformat(data['date']),
        'time': data['time'],
        'venue': data['venue'],
        'capacity': int(data['capacity']),
        'price': float(data['price']),
        'category': data['category'],
        'image_url': data.get('image_url', ''),
        'status': 'active',
        'created_by': request.user['user_id'],
        'created_at': datetime.utcnow()
    }
    
    result = events_collection.insert_one(event)
    event['_id'] = str(result.inserted_id)
    event['date'] = event['date'].isoformat()
    
    return jsonify({
        'message': 'Event created successfully',
        'event': event
    }), 201

@app.route('/api/admin/events/<event_id>', methods=['PUT'])
@require_admin
def update_event(event_id):
    try:
        data = request.get_json()
        # Ensure only the owner admin can update
        existing = events_collection.find_one({'_id': ObjectId(event_id)})
        if not existing:
            return jsonify({'error': 'Event not found'}), 404
        if str(existing.get('created_by')) != str(request.user['user_id']):
            return jsonify({'error': 'Not authorized to update this event'}), 403
        
        update_data = {
            'title': data['title'],
            'description': data['description'],
            'date': datetime.fromisoformat(data['date']),
            'time': data['time'],
            'venue': data['venue'],
            'capacity': int(data['capacity']),
            'price': float(data['price']),
            'category': data['category'],
            'image_url': data.get('image_url', ''),
            'updated_at': datetime.utcnow()
        }
        
        result = events_collection.update_one(
            {'_id': ObjectId(event_id)},
            {'$set': update_data}
        )
        
        return jsonify({'message': 'Event updated successfully'})
    except:
        return jsonify({'error': 'Invalid event ID'}), 400

@app.route('/api/admin/events/<event_id>', methods=['DELETE'])
@require_admin
def delete_event(event_id):
    try:
        # Ensure only the owner admin can delete
        existing = events_collection.find_one({'_id': ObjectId(event_id)})
        if not existing:
            return jsonify({'error': 'Event not found'}), 404
        if str(existing.get('created_by')) != str(request.user['user_id']):
            return jsonify({'error': 'Not authorized to delete this event'}), 403
        events_collection.update_one(
            {'_id': ObjectId(event_id)},
            {'$set': {'status': 'deleted', 'updated_at': datetime.utcnow()}}
        )
        return jsonify({'message': 'Event deleted successfully'})
    except:
        return jsonify({'error': 'Invalid event ID'}), 400

@app.route('/api/bookings', methods=['POST'])
@require_auth
def create_booking():
    data = request.get_json()
    
    # Check if event exists and has capacity
    event = events_collection.find_one({'_id': ObjectId(data['event_id'])})
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    if event['status'] != 'active':
        return jsonify({'error': 'Event is not available'}), 400
    
    # Count existing confirmed bookings for this event
    existing_bookings = bookings_collection.count_documents({
        'event_id': data['event_id'],
        'status': 'confirmed'
    })
    
    if existing_bookings >= event['capacity']:
        return jsonify({'error': 'Event is fully booked'}), 400
    
    # Check if user already booked this event
    existing_booking = bookings_collection.find_one({
        'event_id': data['event_id'],
        'user_id': request.user['user_id'],
        'status': {'$in': ['pending', 'confirmed']}
    })
    
    if existing_booking:
        return jsonify({'error': 'You have already booked this event'}), 400
    
    booking = {
        'event_id': data['event_id'],
        'user_id': request.user['user_id'],
        'tickets': int(data['tickets']),
        'total_amount': float(data['tickets']) * event['price'],
        'status': 'pending',
        'booking_date': datetime.utcnow()
    }
    
    result = bookings_collection.insert_one(booking)
    booking['_id'] = str(result.inserted_id)
    
    return jsonify({
        'message': 'Booking created successfully',
        'booking': booking
    }), 201

@app.route('/api/bookings/user', methods=['GET'])
@require_auth
def get_user_bookings():
    bookings = list(bookings_collection.find({'user_id': request.user['user_id']}))
    
    for booking in bookings:
        booking['_id'] = str(booking['_id'])
        booking['booking_date'] = booking['booking_date'].isoformat()
        
        # Get event details
        event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
        if event:
            booking['event'] = {
                'title': event['title'],
                'date': event['date'].isoformat(),
                'time': event['time'],
                'venue': event['venue']
            }
    
    return jsonify(bookings)

@app.route('/api/admin/bookings', methods=['GET'])
@require_admin
def get_all_bookings():
    # Only return bookings for events created by this admin
    admin_id = request.user['user_id']
    admin_events = list(events_collection.find({'created_by': admin_id}))
    admin_event_ids = [str(e['_id']) for e in admin_events]
    bookings = list(bookings_collection.find({'event_id': {'$in': admin_event_ids}}))
    
    for booking in bookings:
        booking['_id'] = str(booking['_id'])
        booking['booking_date'] = booking['booking_date'].isoformat()
        
        # Get event details
        event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
        if event:
            booking['event'] = {
                'title': event['title'],
                'date': event['date'].isoformat(),
                'time': event['time'],
                'venue': event['venue']
            }
        
        # Get user details
        user = users_collection.find_one({'_id': ObjectId(booking['user_id'])})
        if user:
            booking['user'] = {
                'name': user['name'],
                'email': user['email']
            }
    
    return jsonify(bookings)

@app.route('/api/admin/bookings/<booking_id>/approve', methods=['PUT'])
@require_admin
def approve_booking(booking_id):
    try:
        # Ensure the booking belongs to an event created by this admin
        booking = bookings_collection.find_one({'_id': ObjectId(booking_id)})
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
        if not event:
            return jsonify({'error': 'Event not found'}), 404
        if str(event.get('created_by')) != str(request.user['user_id']):
            return jsonify({'error': 'Not authorized to approve this booking'}), 403

        bookings_collection.update_one(
            {'_id': ObjectId(booking_id)},
            {'$set': {'status': 'confirmed'}}
        )
        return jsonify({'message': 'Booking approved successfully'})
    except:
        return jsonify({'error': 'Invalid booking ID'}), 400

@app.route('/api/admin/bookings/<booking_id>/reject', methods=['PUT'])
@require_admin
def reject_booking(booking_id):
    try:
        # Ensure the booking belongs to an event created by this admin
        booking = bookings_collection.find_one({'_id': ObjectId(booking_id)})
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
        if not event:
            return jsonify({'error': 'Event not found'}), 404
        if str(event.get('created_by')) != str(request.user['user_id']):
            return jsonify({'error': 'Not authorized to reject this booking'}), 403

        bookings_collection.update_one(
            {'_id': ObjectId(booking_id)},
            {'$set': {'status': 'rejected'}}
        )
        return jsonify({'message': 'Booking rejected successfully'})
    except:
        return jsonify({'error': 'Invalid booking ID'}), 400

@app.route('/api/admin/users', methods=['GET'])
@require_admin
def get_all_users():
    users = list(users_collection.find({'role': 'customer'}))
    
    for user in users:
        user['_id'] = str(user['_id'])
        user['created_at'] = user['created_at'].isoformat()
        del user['password']
    
    return jsonify(users)

@app.route('/api/admin/dashboard', methods=['GET'])
@require_admin
def admin_dashboard():
    # Get statistics
    total_events = events_collection.count_documents({'status': 'active'})
    total_users = users_collection.count_documents({'role': 'customer'})
    total_bookings = bookings_collection.count_documents({'status': 'confirmed'})
    pending_bookings = bookings_collection.count_documents({'status': 'pending'})
    
    # Get recent events
    recent_events = list(events_collection.find({'status': 'active'}).sort('created_at', -1).limit(5))
    for event in recent_events:
        event['_id'] = str(event['_id'])
        event['date'] = event['date'].isoformat()
    
    # Get recent bookings
    recent_bookings = list(bookings_collection.find().sort('booking_date', -1).limit(5))
    for booking in recent_bookings:
        booking['_id'] = str(booking['_id'])
        booking['booking_date'] = booking['booking_date'].isoformat()
        
        event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
        if event:
            booking['event_title'] = event['title']
    
    return jsonify({
        'stats': {
            'total_events': total_events,
            'total_users': total_users,
            'total_bookings': total_bookings,
            'pending_bookings': pending_bookings
        },
        'recent_events': recent_events,
        'recent_bookings': recent_bookings
    })

@app.route('/download_ticket/<booking_id>', methods=['GET'])
@require_auth
def download_ticket(booking_id):
    # Find the booking and ensure it belongs to the user and is confirmed
    booking = bookings_collection.find_one({'_id': ObjectId(booking_id)})
    if not booking or str(booking['user_id']) != str(request.user['user_id']) or booking['status'] != 'confirmed':
        abort(403)
    event = events_collection.find_one({'_id': ObjectId(booking['event_id'])})
    if not event:
        abort(404)
    # Fetch user details
    user = users_collection.find_one({'_id': ObjectId(request.user['user_id'])})
    user_name = user['name'] if user and 'name' in user else ''
    user_email = user['email'] if user and 'email' in user else ''
    # Generate PDF
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    p.setFont("Helvetica-Bold", 20)
    p.drawString(72, 720, "Event Ticket")
    p.setFont("Helvetica", 14)
    p.drawString(72, 680, f"Event: {event['title']}")
    p.drawString(72, 660, f"Date: {event['date'].strftime('%Y-%m-%d') if hasattr(event['date'], 'strftime') else event['date']}")
    p.drawString(72, 640, f"Time: {event['time']}")
    p.drawString(72, 620, f"Venue: {event['venue']}")
    p.drawString(72, 600, f"Tickets: {booking['tickets']}")
    p.drawString(72, 580, f"Booking ID: {booking_id}")
    p.drawString(72, 560, f"Name: {user_name}")
    p.drawString(72, 540, f"Email: {user_email}")
    p.showPage()
    p.save()
    buffer.seek(0)
    return send_file(buffer, mimetype='application/pdf', as_attachment=True, download_name=f"ticket_{booking_id}.pdf")

@app.route('/api/user_bookings', methods=['GET'])
@require_auth
def user_bookings():
    # Authenticated alias for a lightweight list of this user's bookings
    user_id = request.user['user_id']
    bookings = list(bookings_collection.find({'user_id': user_id}))
    for booking in bookings:
        booking['_id'] = str(booking['_id'])
    return jsonify(bookings)

# Serve static HTML files
@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/index.html')
def index_html():
    return app.send_static_file('index.html')

@app.route('/admin')
def admin():
    return app.send_static_file('admin.html')

@app.route('/admin.html')
def admin_html():
    return app.send_static_file('admin.html')

# Serve static files (CSS, JS, images)
@app.route('/css/<path:filename>')
def serve_css(filename):
    return app.send_static_file(f'css/{filename}')

@app.route('/js/<path:filename>')
def serve_js(filename):
    return app.send_static_file(f'js/{filename}')

@app.route('/images/<path:filename>')
def serve_images(filename):
    return app.send_static_file(f'images/{filename}')

@app.route('/user_dashboard.html')
def user_dashboard():
    return send_from_directory('static', 'user_dashboard.html')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000) 