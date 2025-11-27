# Task Management System

A comprehensive full-stack task management application with React Vite MUI frontend and Express MongoDB backend.

## Features

### Core Functionality
- **User Authentication** - Role-based access (Admin, Manager, User)
- **Task Management** - Create, assign, update, and track tasks
- **File Uploads** - Support for images, documents, audio, and video files
- **Checklist Tasks** - Break down tasks into sub-items with completion tracking
- **Real-time Notifications** - Socket.IO powered instant notifications
- **Task Suggestions** - Smart autocomplete based on previous tasks
- **Deadline Management** - Set and track task deadlines
- **Priority Levels** - Low, Medium, High, Urgent
- **Audit Logs** - Complete activity tracking for admins
- **Dashboard Analytics** - Task statistics and overview
- **Responsive Design** - Works on desktop and mobile

### User Roles

#### Admin
- Full system access
- View audit logs
- Manage all users
- Access system-wide dashboard
- Create and manage tasks

#### Manager
- Create tasks and assign to users
- Add new users to the system
- View tasks created by them
- Receive notifications on task updates
- Access task analytics

#### User
- View assigned tasks
- Update task status
- Check/uncheck checklist items
- Upload attachments
- Receive task notifications

## Project Structure

```
aiApp/
├── frontend/                 # React Vite MUI application
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   └── Layout.jsx   # Main layout with navigation
│   │   ├── context/         # React context providers
│   │   │   └── AuthContext.jsx
│   │   ├── pages/           # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── CreateTask.jsx
│   │   │   ├── TaskDetail.jsx (stub)
│   │   │   ├── Users.jsx (stub)
│   │   │   ├── AdminDashboard.jsx (stub)
│   │   │   └── AuditLogs.jsx (stub)
│   │   ├── services/        # API services
│   │   │   ├── api.js       # HTTP client
│   │   │   └── socket.js    # WebSocket client
│   │   └── App.jsx          # Main app with routing
│   └── package.json
│
└── backend/                 # Express MongoDB API
    ├── src/
    │   ├── models/          # Mongoose models
    │   │   ├── User.js
    │   │   ├── Task.js
    │   │   ├── Notification.js
    │   │   └── AuditLog.js
    │   ├── controllers/     # Request handlers
    │   │   ├── auth.controller.js
    │   │   ├── task.controller.js
    │   │   ├── user.controller.js
    │   │   ├── notification.controller.js
    │   │   └── admin.controller.js
    │   ├── routes/          # API routes
    │   ├── middleware/      # Custom middleware
    │   │   ├── auth.js      # JWT authentication
    │   │   ├── upload.js    # File upload (multer)
    │   │   └── auditLog.js  # Audit logging
    │   ├── services/        # Business logic
    │   │   └── notification.service.js
    │   ├── config/          # Configuration
    │   │   └── database.js  # MongoDB connection
    │   └── server.js        # Server entry point
    ├── uploads/             # Uploaded files directory
    └── package.json
```

## Prerequisites

- **Node.js** (v22.x or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn**

## Installation

### 1. Clone and Setup

```bash
cd aiApp
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` file:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database - Update with your MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/taskmanager

# JWT Secret - Change this to a secure random string
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Default Admin User (customize these!)
ADMIN_NAME=Admin User
ADMIN_EMAIL=admin@taskmanager.com
ADMIN_PASSWORD=Admin@123456
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
cp .env.example .env
```

Edit `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Running the Application

### Start MongoDB

Make sure MongoDB is running:
```bash
# If installed locally
mongod

# Or use MongoDB Atlas connection string in .env
```

### Seed Database (First Time Setup)

**Option 1: Admin Only (Production)**
```bash
cd backend
npm run seed:admin
```

**Option 2: With Sample Data (Development)**
```bash
cd backend
npm run seed:all
```

This creates:
- Admin user (from `.env`)
- Manager user: `manager@taskmanager.com` / `Manager@123456`
- 2 regular users with sample tasks

See [backend/scripts/README.md](backend/scripts/README.md) for details.

### Start Backend Server

```bash
cd backend
npm run dev
```

Server runs on: http://localhost:5000

### Start Frontend

```bash
cd frontend
npm run dev
```

App runs on: http://localhost:5173

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user

### Tasks (`/api/tasks`)
- `POST /` - Create task (with file upload, Manager/Admin only)
- `GET /` - Get all tasks (filtered by role)
- `GET /:id` - Get task details
- `PUT /:id` - Update task (Manager/Admin only)
- `PATCH /:id/status` - Update task status (assigned user)
- `PATCH /:id/checklist/:itemId` - Update checklist item
- `DELETE /:id` - Delete task (Manager/Admin only)
- `GET /suggestions` - Get task title suggestions

### Users (`/api/users`)
- `GET /` - Get users (Manager/Admin only)
- `POST /` - Create user (Manager/Admin only)
- `PUT /:id` - Update user (Manager/Admin only)
- `DELETE /:id` - Delete user (Admin only)

### Notifications (`/api/notifications`)
- `GET /` - Get user notifications
- `GET /unread-count` - Get unread notification count
- `PATCH /:id/read` - Mark notification as read
- `PATCH /read-all` - Mark all as read

### Admin (`/api/admin`)
- `GET /audit-logs` - Get audit logs (Admin only)
- `GET /dashboard-stats` - Get dashboard statistics (Admin/Manager)

## Default Test Users

Create test users via the register page or directly in MongoDB:

```javascript
// Admin User
{
  name: "Admin User",
  email: "admin@example.com",
  password: "admin123",
  role: "admin"
}

// Manager User
{
  name: "Manager User",
  email: "manager@example.com",
  password: "manager123",
  role: "manager"
}

// Regular User
{
  name: "Regular User",
  email: "user@example.com",
  password: "user123",
  role: "user"
}
```

## Usage Guide

### Creating a Task (Manager/Admin)

1. Navigate to "Create Task" from the dashboard
2. Fill in task details:
   - **Title**: Task name (with autocomplete suggestions)
   - **Description**: Detailed description
   - **Type**: Choose "Simple Task" or "Checklist Task"
   - **Checklist**: Add items if checklist type selected
   - **Assign To**: Select user from dropdown
   - **Deadline**: Set due date and time
   - **Priority**: Set urgency level
3. **Upload Files**: Drag & drop or click to upload (images, PDFs, documents, audio, video)
4. Click "Create Task"

### Managing Tasks (User)

1. View assigned tasks in Dashboard or Tasks page
2. Click on a task to view details
3. Update task status: Pending → In Progress → Completed
4. For checklist tasks, check off completed items
5. Manager receives notification on each update

### Notifications

- Real-time notifications via Socket.IO
- Notification triggers:
  - Task assigned to you
  - Task updated by manager
  - Checklist item completed by user
  - Task deadline approaching
  - Task completed

## Technologies Used

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Material-UI (MUI)** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time communication
- **React Dropzone** - File upload
- **Day.js** - Date handling
- **Recharts** - Charts and analytics

### Backend
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **Socket.IO** - Real-time communication
- **Multer** - File upload handling
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Helmet** - Security headers
- **Morgan** - Request logging
- **CORS** - Cross-origin support

## Implementation Status

### ✅ Completed
- Backend API (all endpoints)
- Database models and schemas
- Authentication system
- File upload functionality
- Real-time notifications
- Audit logging
- Task creation with file uploads
- Dashboard page
- Tasks list page
- Login/Register pages
- Layout with navigation

### 🔄 Stub Implementation (See IMPLEMENTATION_GUIDE.md)
- TaskDetail page
- Users management page
- AdminDashboard page
- AuditLogs page

## Next Steps

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for:
- Detailed implementation instructions for remaining pages
- Code examples and patterns
- Feature enhancements
- WhatsApp integration
- Additional features

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- CORS configuration
- Helmet security headers
- File type validation
- File size limits (50MB)
- Input sanitization

## Development Scripts

### Backend
```bash
npm run dev      # Start with nodemon (auto-restart)
npm start        # Start production server
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in backend `.env`
- For MongoDB Atlas, whitelist your IP address

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
npx kill-port 5000

# Kill process on port 5173 (frontend)
npx kill-port 5173
```

### File Upload Issues
- Check `backend/uploads/` directory exists
- Verify file size under 50MB
- Ensure correct MIME types

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC

## Support

For issues and questions, please refer to:
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) - Detailed implementation guide
- Backend logs in the terminal
- Browser console for frontend errors

---

**Built with ❤️ using React, Express, MongoDB, and Material-UI**
