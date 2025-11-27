# Task System Updates - Implementation Status

## Completed Changes

### 1. ✅ Task Model - Made Project Required
**File:** `backend/src/models/Task.js`
- Changed `project` field from optional to required
- Now all tasks MUST belong to a project

### 2. ✅ CreateTask Page - Added Project Selection
**File:** `frontend/src/pages/CreateTask.jsx`

**Changes Made:**
- Added project dropdown (required field)
- Admin creates tasks for Managers
- Managers create tasks for Users
- Added `loadProjects()` and `loadManagers()` functions
- Updated form submission to include project field
- Shows only active managers/users

**Key Code:**
```javascript
// Admin sees managers, Manager sees users
{currentUser.role === 'admin' ? (
  managers.map((manager) => (
    <MenuItem key={manager._id} value={manager._id}>
      {manager.name} ({manager.email})
    </MenuItem>
  ))
) : (
  users.map((user) => (
    <MenuItem key={user._id} value={user._id}>
      {user.name} ({user.email})
    </MenuItem>
  ))
)}
```

## Remaining Tasks

### 3. TODO: Create ProjectTasks Page
**File to create:** `frontend/src/pages/ProjectTasks.jsx`

This page will show all tasks for a specific project with ability to:
- View all tasks in the project
- Edit existing tasks
- Change task status (pending, in-progress, completed, cancelled)
- Create new tasks for the project
- Filter tasks by status

**Suggested Implementation:**
```javascript
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, taskAPI } from '../services/api';
// ... MUI imports

export default function ProjectTasks() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const loadProjectData = async () => {
    const [projectRes, tasksRes] = await Promise.all([
      projectAPI.getProject(projectId),
      projectAPI.getProjectTasks(projectId)
    ]);
    setProject(projectRes.data);
    setTasks(tasksRes.data);
  };

  // Task status update, edit dialog, etc.
}
```

### 4. TODO: Update Tasks Page to Show Projects Grid
**File to update:** `frontend/src/pages/Tasks.jsx`

Transform the Tasks page to show:
- Grid of project cards (similar to AdminDashboard)
- Each card shows:
  - Project icon with color
  - Project name
  - Number of tasks (total, pending, in-progress, completed)
  - Click to navigate to `/projects/:id/tasks`

**Suggested Structure:**
```javascript
<Grid container spacing={3}>
  {projects.map((project) => (
    <Grid item xs={12} sm={6} md={4} key={project._id}>
      <Card
        onClick={() => navigate(`/projects/${project._id}/tasks`)}
        sx={{ cursor: 'pointer', '&:hover': { boxShadow: 6 } }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{
              width: 48,
              height: 48,
              bgcolor: project.color,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}>
              <ProjectIcon />
            </Box>
            <Typography variant="h6">{project.name}</Typography>
          </Box>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2">
              Total Tasks: {project.taskStats.total}
            </Typography>
            <Typography variant="body2">
              Pending: {project.taskStats.pending}
            </Typography>
            <Typography variant="body2">
              In Progress: {project.taskStats['in-progress']}
            </Typography>
            <Typography variant="body2">
              Completed: {project.taskStats.completed}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  ))}
</Grid>
```

### 5. TODO: Add Notification Button to Layout
**File to update:** `frontend/src/components/Layout.jsx`

Add a notification bell icon to the app bar with:
- Badge showing unread count
- Dropdown menu with notifications list
- Click to mark as read
- Shows task-related notifications (created, updated, completed, etc.)

**Implementation Steps:**
1. Create NotificationMenu component
2. Add notification API endpoints (backend)
3. Use Socket.IO for real-time notifications
4. Add badge with unread count
5. Store notifications state in context or local state

**Suggested Code:**
```javascript
import NotificationsIcon from '@mui/icons-material/Notifications';
import Badge from '@mui/material/Badge';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

function NotificationButton() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <IconButton
        color="inherit"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        {notifications.map((notif) => (
          <MenuItem key={notif._id}>
            {notif.message}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
```

### 6. TODO: Add Task Edit and Status Update
**Files to update:**
- `frontend/src/pages/TaskDetail.jsx` (add edit mode)
- `frontend/src/pages/ProjectTasks.jsx` (add inline edit)
- `backend/src/controllers/task.controller.js` (already has update endpoint)

**Features to add:**
1. Edit task dialog
2. Status change buttons (Mark as In Progress, Complete, Cancel)
3. Update assigned user
4. Update deadline
5. Add/remove checklist items

**Status Update Buttons:**
```javascript
<Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
  {task.status === 'pending' && (
    <Button
      variant="contained"
      onClick={() => updateStatus('in-progress')}
    >
      Start Task
    </Button>
  )}
  {task.status === 'in-progress' && (
    <>
      <Button
        variant="contained"
        color="success"
        onClick={() => updateStatus('completed')}
      >
        Complete
      </Button>
      <Button
        variant="outlined"
        color="error"
        onClick={() => updateStatus('cancelled')}
      >
        Cancel
      </Button>
    </>
  )}
</Box>
```

## Backend Updates Needed

### Update Task Controller
**File:** `backend/src/controllers/task.controller.js`

Ensure the createTask function handles the new flow:
- Admin creates tasks for managers
- Managers create tasks for users
- Project field is required

### Update Routes
**File:** `frontend/src/App.jsx`

Add new route for project tasks:
```javascript
<Route
  path="/projects/:projectId/tasks"
  element={
    <PrivateRoute roles={['admin', 'manager']}>
      <Layout><ProjectTasks /></Layout>
    </PrivateRoute>
  }
/>
```

## Notification System Implementation

### Backend - Notification Model
Already exists: `backend/src/models/Notification.js`

### Backend - Create Notifications
Update task controller to create notifications:
```javascript
// When task is created
await Notification.create({
  recipient: task.assignedTo,
  sender: req.user._id,
  type: 'task_assigned',
  message: `You have been assigned a new task: ${task.title}`,
  relatedTask: task._id
});

// Emit Socket.IO event
io.to(task.assignedTo.toString()).emit('notification', notification);
```

### Frontend - Notification Context
Create context to manage notifications:
```javascript
// frontend/src/context/NotificationContext.jsx
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const socket = useSocket();

  useEffect(() => {
    if (socket) {
      socket.on('notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
      });
    }
  }, [socket]);

  const markAsRead = async (notificationId) => {
    await notificationAPI.markAsRead(notificationId);
    setNotifications(prev =>
      prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
    );
  };

  return (
    <NotificationContext.Provider value={{ notifications, markAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
```

## Testing Checklist

### Task Creation Flow
- [ ] Admin can select project
- [ ] Admin can assign task to manager
- [ ] Manager can select project
- [ ] Manager can assign task to user
- [ ] Project field is required
- [ ] Can't submit without project

### Tasks Page
- [ ] Shows all projects user has access to
- [ ] Projects display with icon and color
- [ ] Shows task counts for each project
- [ ] Click navigates to project tasks page

### Project Tasks Page
- [ ] Shows all tasks for the project
- [ ] Can create new task for project
- [ ] Can edit existing tasks
- [ ] Can update task status
- [ ] Can filter tasks by status

### Notifications
- [ ] Notification bell appears in header
- [ ] Badge shows unread count
- [ ] Clicking shows dropdown with notifications
- [ ] Can mark notifications as read
- [ ] Real-time updates via Socket.IO
- [ ] Notifications created when:
  - Task is assigned
  - Task is completed
  - Task is cancelled
  - Checklist item is marked
  - Task deadline approaches

## Priority Order

1. **High Priority:**
   - Update Tasks page to show projects grid
   - Create ProjectTasks page
   - Add task status update functionality

2. **Medium Priority:**
   - Add notification button to Layout
   - Implement real-time notifications

3. **Low Priority:**
   - Enhanced task editing features
   - Task filtering and sorting
   - Task analytics/reports

## Notes

- All task operations should create audit logs
- Socket.IO is already configured in the codebase
- Notification model already exists
- Task model indexes are already set up
- Consider adding task templates for common tasks
- Consider adding task dependencies (blocked by, blocks)
