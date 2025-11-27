# Task Manager Implementation Guide

## Project Overview

This is a comprehensive task management system with the following features:
- User authentication (Admin, Manager, User roles)
- Task creation with file uploads (images, documents, audio, video)
- Task assignment with notifications
- Checklist support within tasks
- Real-time notifications via Socket.IO
- Audit logs for all actions
- Admin dashboard with statistics
- Task suggestions while typing

## Backend Structure (Completed)

### Models
- **User**: Authentication and user management
- **Task**: Tasks with attachments and checklists
- **Notification**: Real-time notifications
- **AuditLog**: Complete activity tracking

### API Endpoints

#### Auth (`/api/auth`)
- POST `/register` - Register new user
- POST `/login` - Login
- GET `/me` - Get current user

#### Tasks (`/api/tasks`)
- POST `/` - Create task (with file upload)
- GET `/` - Get all tasks
- GET `/:id` - Get task details
- PUT `/:id` - Update task
- PATCH `/:id/status` - Update task status
- PATCH `/:id/checklist/:itemId` - Update checklist item
- DELETE `/:id` - Delete task
- GET `/suggestions` - Get task suggestions

#### Users (`/api/users`)
- GET `/` - Get users
- POST `/` - Create user
- PUT `/:id` - Update user
- DELETE `/:id` - Delete user

#### Notifications (`/api/notifications`)
- GET `/` - Get notifications
- GET `/unread-count` - Get unread count
- PATCH `/:id/read` - Mark as read
- PATCH `/read-all` - Mark all as read

#### Admin (`/api/admin`)
- GET `/audit-logs` - Get audit logs
- GET `/dashboard-stats` - Get dashboard statistics

## Frontend Pages To Complete

### 1. Dashboard Page (`src/pages/Dashboard.jsx`)

Main dashboard showing:
- Task overview (pending, in-progress, completed)
- Recent tasks assigned to user
- Upcoming deadlines
- Quick actions

```jsx
import { useState, useEffect } from 'react';
import { Container, Grid, Card, CardContent, Typography, Button } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tasksRes = await taskAPI.getTasks();
      setTasks(tasksRes.data);

      // Calculate stats
      const pending = tasksRes.data.filter(t => t.status === 'pending').length;
      const inProgress = tasksRes.data.filter(t => t.status === 'in-progress').length;
      const completed = tasksRes.data.filter(t => t.status === 'completed').length;

      setStats({ pending, inProgress, completed, total: tasksRes.data.length });
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {user.name}
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Tasks
              </Typography>
              <Typography variant="h4">{stats.total || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Pending
              </Typography>
              <Typography variant="h4">{stats.pending || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                In Progress
              </Typography>
              <Typography variant="h4">{stats.inProgress || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Completed
              </Typography>
              <Typography variant="h4">{stats.completed || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {(user.role === 'admin' || user.role === 'manager') && (
        <Button
          variant="contained"
          onClick={() => navigate('/tasks/create')}
          sx={{ mb: 3 }}
        >
          Create New Task
        </Button>
      )}

      <Typography variant="h5" gutterBottom>
        Recent Tasks
      </Typography>
      {/* Add task list component here */}
    </Container>
  );
}
```

### 2. Tasks Page (`src/pages/Tasks.jsx`)

List all tasks with filtering options.

Key features:
- Filter by status, priority
- Search functionality
- Task cards with status indicators

### 3. CreateTask Page (`src/pages/CreateTask.jsx`)

Create task with:
- Title and description
- File upload (drag & drop)
- User assignment dropdown
- Task type (text or checklist)
- Checklist items (if checklist type)
- Deadline picker
- Priority selector
- Task suggestions while typing title

Use `react-dropzone` for file uploads:
```jsx
import { useDropzone } from 'react-dropzone';

const { getRootProps, getInputProps } = useDropzone({
  onDrop: (files) => {
    // Handle files
  },
  accept: {
    'image/*': [],
    'application/pdf': [],
    'audio/*': [],
    'video/*': []
  }
});
```

### 4. TaskDetail Page (`src/pages/TaskDetail.jsx`)

Show complete task details:
- Task information
- Attachments (with download)
- Checklist (if applicable) with checkboxes
- Status update buttons
- Comments section (future enhancement)

### 5. Users Page (`src/pages/Users.jsx`)

User management for admin/manager:
- List all users
- Create new users
- Edit user details
- Deactivate users

### 6. AdminDashboard Page (`src/pages/AdminDashboard.jsx`)

Admin-only dashboard:
- System-wide statistics
- Task analytics charts (use `recharts`)
- User activity overview
- Recent audit logs

### 7. AuditLogs Page (`src/pages/AuditLogs.jsx`)

Complete audit trail:
- Filterable log entries
- Pagination
- Export functionality

## Updated Layout Component

The Layout needs to include:
- Notifications bell icon with badge
- User menu
- Role-based navigation items

```jsx
// Add to Layout.jsx
import { Badge, IconButton, Menu, MenuItem } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { notificationAPI } from '../services/api';

// In component:
const [unreadCount, setUnreadCount] = useState(0);

useEffect(() => {
  loadUnreadCount();

  // Listen for real-time notifications
  socketService.on('notification', (notification) => {
    setUnreadCount(prev => prev + 1);
    // Show toast notification
  });
}, []);
```

## Environment Variables

### Backend `.env`
```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Running the Application

### Prerequisites
- Node.js v22+
- MongoDB running locally or connection string

### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Key Features Implementation Notes

### 1. File Upload
- Backend uses `multer` middleware
- Supports images, PDFs, audio, video
- Files stored in `backend/uploads/`
- Access via `/uploads/:filename`

### 2. Real-time Notifications
- Socket.IO connection on user login
- Notifications sent on:
  - Task assigned
  - Task updated
  - Checklist item checked
  - Task completed
  - Deadline approaching

### 3. Task Suggestions
- Based on manager's previous task titles
- Autocomplete while typing
- Endpoint: GET `/api/tasks/suggestions?query=text`

### 4. Checklist Items
- Each item tracks completion
- Notifications sent to manager on check/uncheck
- Shows who completed and when

### 5. Audit Logs
- Every action logged
- Tracks IP address and user agent
- Searchable and filterable
- Admin-only access

## Next Steps

1. Create remaining page components
2. Add notification toast system (use `notistack` package)
3. Implement file preview for images
4. Add task comments feature
5. Implement WhatsApp integration for notifications
6. Add time estimation for tasks
7. Implement duplicate task detection
8. Add task templates
9. Export functionality for audit logs
10. Mobile responsive optimization

## Testing

Create test users:
```bash
# Use the register endpoint or create directly in MongoDB
# Admin user: admin@example.com
# Manager user: manager@example.com
# Regular user: user@example.com
```

## Security Considerations

- JWT tokens expire in 30 days
- Passwords hashed with bcrypt
- Role-based access control on all routes
- File upload size limited to 50MB
- CORS configured
- Helmet.js for security headers

## Performance Optimizations

- MongoDB indexes on frequently queried fields
- Pagination for large lists
- Socket.IO for real-time updates (no polling)
- File upload size limits
- Lazy loading for images

## Future Enhancements

- Email notifications
- WhatsApp integration
- Task templates
- Recurring tasks
- Task dependencies
- Gantt chart view
- Mobile app (React Native)
- Desktop app (Electron)
- Calendar view
- Time tracking
- Reports and analytics
