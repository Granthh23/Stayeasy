# StayEasy - PG & Hostel Booking Platform

A complete MERN stack application for finding and booking PG accommodations and hostels with Cloudinary image integration.

## Features

### User Features
- User Authentication - Register/Login with JWT tokens
- Advanced Search - Search by location, price, name with real-time filtering
- Browse PG Listings - Grid layout with detailed information
- Detailed PG View - Comprehensive PG information with image gallery
- Booking System - Book PG accommodations with duration selection
- User Dashboard - Manage bookings and profile
- Mobile Responsive - Optimized for all devices

### Admin Features
- Admin Dashboard - Overview statistics and analytics
- PG Management - Create, Read, Update, Delete PGs
- Booking Management - Approve/Reject booking requests
- User Management - View and manage all users
- Image Upload - Cloudinary integration for PG images
- Real-time Updates - Live status tracking

### Technical Features
- Modern UI - Tailwind CSS with responsive design
- Secure Auth - JWT-based authentication with bcrypt password hashing
- MongoDB - Mongoose ODM with proper relationships
- RESTful API - Express.js with comprehensive error handling
- Cloudinary Integration - Image upload and management
- Real-time Updates - Instant status synchronization
- Input Validation - Comprehensive form validation and sanitization

## Tech Stack

### Frontend
- React 18 with Hooks and Context API
- Vite for fast development and building
- Tailwind CSS for utility-first styling
- Lucide React for beautiful icons
- React Router for client-side routing
- Axios for HTTP requests with interceptors

### Backend
- Node.js with Express.js framework
- MongoDB with Mongoose ODM
- JWT for stateless authentication
- bcryptjs for secure password hashing
- Cloudinary with multer-storage-cloudinary
- CORS for cross-origin resource sharing

### Image & File Handling
- Cloudinary - Cloud image storage with CDN delivery
- Multer - File upload middleware with validation
- Format Support - JPG, PNG, JPEG images
- Fallback Storage - Local storage backup system

## Project Structure

```
stayeasy/
├── client/                    # React Frontend Application
│   ├── src/
│   │   ├── components/         # Reusable UI Components
│   │   ├── pages/            # Page Components
│   │   │   ├── Home.jsx          # Homepage with PG listings
│   │   │   ├── PGList.jsx        # PG browsing with filters
│   │   │   ├── PGDetails.jsx     # Detailed PG information
│   │   │   ├── AdminDashboard.jsx # Admin management panel
│   │   │   ├── Login.jsx          # User authentication
│   │   │   ├── Register.jsx       # User registration
│   │   │   └── Dashboard.jsx     # User dashboard
│   │   ├── context/           # React Context (Auth, etc.)
│   │   └── utils/            # Utility functions
│   ├── public/
│   └── package.json
├── server/                    # Node.js Backend API
│   ├── models/               # Mongoose Schemas
│   │   ├── User.js            # User model with roles
│   │   ├── PG.js              # PG accommodation model
│   │   └── Booking.js         # Booking management model
│   ├── routes/               # API Route Handlers
│   │   ├── auth.js            # Authentication endpoints
│   │   ├── pgs.js             # PG management endpoints
│   │   ├── bookings.js         # Booking system endpoints
│   │   └── users.js            # User management endpoints
│   ├── middleware/            # Custom Middleware
│   │   ├── auth.js            # JWT verification middleware
│   │   └── adminAuth.js       # Admin role verification
│   ├── config/               # Configuration Files
│   │   ├── db.js              # MongoDB connection
│   │   └── cloudinary.js       # Cloudinary image storage
│   ├── uploads/              # Local image storage backup
│   └── package.json
├── package.json                # Root package.json
└── README.md                 # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local instance or cloud)
- npm or yarn package manager

### 1. Clone Repository
```bash
git clone https://github.com/your-username/stayeasy.git
cd stayeasy
```

### 2. Install Dependencies
```bash
# Install all dependencies for both client and server
npm install

# Or install separately
cd client && npm install
cd server && npm install
```

### 3. Environment Setup
Create a `.env` file in the `server` directory:

```env
# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/stayeasy?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Server Configuration
PORT=5000
NODE_ENV=development

# Cloudinary Configuration (Required for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Start MongoDB
Ensure MongoDB is running locally or update with your cloud MongoDB connection string.

### 5. Run Application

```bash
# Start both client and server concurrently
npm run dev

# Or start individually
npm run server    # Starts backend on port 5000
npm run client    # Starts frontend on port 5173
```

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user profile

### PG Management Endpoints
- `GET /api/pgs` - Get all PGs with filtering and pagination
- `GET /api/pgs/:id` - Get single PG details
- `POST /api/pgs` - Create new PG (admin only, with image upload)
- `PUT /api/pgs/:id` - Update PG (admin only)
- `DELETE /api/pgs/:id` - Delete PG (admin only)
- `GET /api/pgs/featured/all` - Get featured PGs for homepage

### Booking Endpoints
- `POST /api/bookings` - Create new booking (users)
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/admin/all` - Get all bookings (admin)
- `PUT /api/bookings/admin/:id` - Update booking status (admin)
- `DELETE /api/bookings/:id` - Cancel booking (users)

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['user', 'admin'], default: 'user')
}
```

### PG Model
```javascript
{
  name: String,
  address: String,
  price: Number,
  facilities: [String],
  image: String,        // Single image URL from Cloudinary
  description: String,
  availability: Boolean (default: true),
  location: String,
  contactNumber: String
}
```

### Booking Model
```javascript
{
  userId: ObjectId (ref: 'User'),
  pgId: ObjectId (ref: 'PG'),
  checkInDate: Date,
  status: String (enum: ['Pending', 'Confirmed', 'Rejected'], default: 'Pending'),
  duration: Number,
  totalPrice: Number,
  specialRequests: String
}
```

## Upload Pipeline Implementation

### Image Upload Flow
1. Frontend: React form uses `FormData` with `'image'` field (single file)
2. Cloudinary Middleware: `upload.single('image')` processes file upload
3. Controller: Extracts URL from `req.file.path` and saves to MongoDB
4. Database: Stores single `image` field as String (URL)

### Supported Formats
- Images: JPG, PNG, JPEG (max 10MB per file)
- Storage: Cloudinary primary, local storage fallback

## Demo Accounts

### Admin Account
- Email: admin@stayeasy.com
- Password: admin123
- Role: Admin

### User Account
- Email: user@stayeasy.com
- Password: user123
- Role: User

## Implementation Status

### Completed Features
- Project Setup - Complete MERN stack structure
- Authentication System - JWT-based login/register with roles
- PG Management - Full CRUD operations for PGs
- Booking System - Complete booking lifecycle management
- Image Upload - Cloudinary integration with fallback
- Admin Dashboard - Statistics and management interface
- User Dashboard - Booking management and profile
- Responsive Design - Mobile-friendly UI with Tailwind CSS
- Search & Filters - Real-time PG discovery
- Database Relations - Proper MongoDB relationships
- Error Handling - Comprehensive validation and error responses

### Recent Improvements
- Fixed Upload Pipeline - Single image flow with Cloudinary
- Enhanced UI/UX - Better layouts and interactions
- Security Improvements - Input validation and sanitization
- Performance Optimization - Efficient database queries and loading states

## Testing

### Running Tests
```bash
# Run backend tests
cd server && npm test

# Run frontend tests
cd client && npm test
```

### Manual Testing Checklist
- User registration and login flow
- PG creation with image upload
- Search and filter functionality
- Booking creation and management
- Admin dashboard functionality
- Mobile responsiveness
- Error handling and validation

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'Add some AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style and conventions
- Write tests for new features
- Update documentation as needed
- Ensure responsive design for all components

## License

This project is licensed under the ISC License.

## Support

For support, questions, or contributions:
- Email: support@stayeasy.com
- Issues: [GitHub Issues](https://github.com/your-username/stayeasy/issues)
- Documentation: [Project Wiki](https://github.com/your-username/stayeasy/wiki)

---

StayEasy - Making PG accommodation hunting simple and reliable! 
