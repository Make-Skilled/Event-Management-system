# 🚀 EventHub Quick Start Guide

## Prerequisites
- Python 3.8+ installed
- MongoDB installed and running
- All dependencies installed (✅ Done!)

## Step 1: Start MongoDB
Make sure MongoDB is running on your system:

**Windows:**
```bash
mongod
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
```

## Step 2: Start the Application
Run the Flask application:

```bash
python app.py
```

The application will start at: http://localhost:5000

## Step 3: Test the Application
Open a new terminal and run the test script:

```bash
python test_setup.py
```

## Step 4: Access the Platform

### Main Website
- **URL:** http://localhost:5000
- **Features:** Browse events, register/login, book tickets

### Admin Panel
- **URL:** http://localhost:5000/admin.html
- **Features:** Manage events, users, bookings, view dashboard

## Quick Demo Steps

1. **Register as Admin:**
   - Go to main site → Click "Admin" → "Register as Admin"
   - Name: Admin User
   - Email: admin@eventhub.com
   - Password: admin123

2. **Create Events:**
   - Login as admin
   - Go to admin panel
   - Click "Events" → "Create Event"
   - Fill in event details

3. **Register as Customer:**
   - Go to main site → Click "Register"
   - Name: John Doe
   - Email: john@example.com
   - Password: password123

4. **Book Tickets:**
   - Login as customer
   - Browse events
   - Click "Book Now" on any event
   - Select number of tickets

5. **Monitor Everything:**
   - Login as admin
   - View dashboard statistics
   - Check bookings and users

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check if port 27017 is available
- Verify MongoDB installation

### Port Already in Use
- Change port in app.py: `app.run(debug=True, host='0.0.0.0', port=5001)`
- Or kill the process using port 5000

### Module Not Found Errors
- Run: `pip install -r requirements.txt`
- Ensure you're in the correct directory

## API Endpoints

### Public Endpoints
- `GET /api/events` - Get all events
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Protected Endpoints (Require Authentication)
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user` - Get user bookings

### Admin Endpoints (Require Admin Token)
- `POST /api/admin/events` - Create event
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/bookings` - Get all bookings

## Features Overview

### Customer Features
- ✅ User registration and login
- ✅ Browse events with search/filter
- ✅ View event details
- ✅ Book tickets
- ✅ View booking history
- ✅ Responsive design

### Admin Features
- ✅ Admin dashboard with statistics
- ✅ Create, edit, delete events
- ✅ View all users
- ✅ Monitor all bookings
- ✅ Real-time data

### Technical Features
- ✅ JWT authentication
- ✅ Password hashing
- ✅ Role-based access control
- ✅ MongoDB integration
- ✅ RESTful API
- ✅ CORS support
- ✅ Error handling

## Next Steps

1. **Customize Events:** Add your own events
2. **Branding:** Update colors and logos
3. **Email Integration:** Add email notifications
4. **Payment Gateway:** Integrate payment processing
5. **Deploy:** Deploy to production server

---

**🎉 Your EventHub platform is ready to use!** 