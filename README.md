# EventHub - Event Management Platform

A comprehensive event management platform built with Flask, MongoDB, and Tailwind CSS. This platform allows admins to create and manage events while customers can browse and book tickets.

## 🚀 Features

### For Customers
- **User Registration & Authentication**: Secure user registration and login system
- **Event Browsing**: Browse through all available events with search and filter options
- **Event Details**: View detailed information about each event
- **Ticket Booking**: Book tickets for events with real-time availability checking
- **Booking History**: View all your past and current bookings
- **Responsive Design**: Beautiful, mobile-friendly interface

### For Admins
- **Admin Dashboard**: Comprehensive dashboard with statistics and recent activity
- **Event Management**: Create, edit, and delete events
- **User Management**: View all registered users
- **Booking Management**: Monitor all bookings across events
- **Real-time Statistics**: Track total events, users, and bookings

## 🛠️ Technology Stack

### Backend
- **Python Flask**: Web framework for building the API
- **MongoDB**: NoSQL database for data storage
- **PyMongo**: MongoDB driver for Python
- **JWT**: JSON Web Tokens for authentication
- **bcrypt**: Password hashing for security
- **Flask-CORS**: Cross-origin resource sharing support

### Frontend
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework for styling
- **JavaScript (ES6+)**: Modern JavaScript for interactivity
- **Font Awesome**: Icon library

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Python 3.8+**
- **MongoDB** (local installation or MongoDB Atlas)
- **pip** (Python package manager)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd event-management
```

### 2. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory with the following variables:
```env
SECRET_KEY=your-super-secret-key-change-this-in-production
JWT_SECRET=your-jwt-secret-key-change-this-in-production
MONGODB_URI=mongodb://localhost:27017/
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

### 5. Run the Application
```bash
python app.py
```

The application will be available at `http://localhost:5000`

## 📁 Project Structure

```
event-management/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── config.env            # Environment configuration
├── README.md             # Project documentation
├── index.html            # Main landing page
├── admin.html            # Admin panel
├── js/
│   ├── main.js          # Main JavaScript functionality
│   └── admin.js         # Admin panel JavaScript
└── images/              # Image assets (if any)
```

## 🔧 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/admin/register` - Admin registration

### Events
- `GET /api/events` - Get all active events
- `GET /api/events/<id>` - Get specific event details
- `POST /api/admin/events` - Create new event (Admin only)
- `PUT /api/admin/events/<id>` - Update event (Admin only)
- `DELETE /api/admin/events/<id>` - Delete event (Admin only)

### Bookings
- `POST /api/bookings` - Create booking (Authenticated users)
- `GET /api/bookings/user` - Get user's bookings
- `GET /api/admin/bookings` - Get all bookings (Admin only)

### Admin
- `GET /api/admin/users` - Get all users (Admin only)
- `GET /api/admin/dashboard` - Get dashboard statistics (Admin only)

## 👥 User Roles

### Customer
- Register and login
- Browse events
- Book tickets
- View booking history

### Admin
- All customer features
- Create and manage events
- View all users and bookings
- Access admin dashboard

## 🎨 UI Features

### Landing Page
- Hero section with call-to-action
- Event search and filtering
- Responsive event grid
- User authentication modals

### Admin Panel
- Sidebar navigation
- Dashboard with statistics
- Data tables for events, bookings, and users
- Modal forms for event creation/editing

## 🔒 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Cross-origin resource sharing protection
- **Role-based Access**: Different permissions for customers and admins

## 🚀 Deployment

### Local Development
1. Follow the installation steps above
2. Run `python app.py`
3. Access the application at `http://localhost:5000`

### Production Deployment
1. Set up a production MongoDB instance
2. Update environment variables with production values
3. Use a production WSGI server (e.g., Gunicorn)
4. Set up a reverse proxy (e.g., Nginx)
5. Configure SSL certificates

## 🧪 Testing

To test the application:

1. **Start the backend**: `python app.py`
2. **Open the frontend**: Navigate to `http://localhost:5000` in your browser
3. **Register as admin**: Use the admin registration feature
4. **Create events**: Log in as admin and create some test events
5. **Test booking**: Register as a customer and book tickets

## 📝 Sample Data

### Admin Registration
- Name: Admin User
- Email: admin@eventhub.com
- Password: admin123

### Customer Registration
- Name: John Doe
- Email: john@example.com
- Password: password123

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in config.env

2. **Port Already in Use**
   - Change the port in app.py or kill the process using the port

3. **CORS Errors**
   - Ensure the frontend is being served from the correct origin
   - Check CORS configuration in app.py

4. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

Created with ❤️ for event management enthusiasts.

## 🙏 Acknowledgments

- Flask community for the excellent web framework
- Tailwind CSS for the beautiful styling utilities
- MongoDB for the flexible database solution
- Font Awesome for the amazing icons

---

**Happy Event Managing! 🎉** # Event-Management-system
