import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Box,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import { projectAPI, taskAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// Import icons for project display
import FolderIcon from '@mui/icons-material/Folder';
import WorkIcon from '@mui/icons-material/Work';
import CodeIcon from '@mui/icons-material/Code';
import BugReportIcon from '@mui/icons-material/BugReport';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import CloudIcon from '@mui/icons-material/Cloud';
import StorageIcon from '@mui/icons-material/Storage';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import BuildIcon from '@mui/icons-material/Build';
import ScienceIcon from '@mui/icons-material/Science';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import SchoolIcon from '@mui/icons-material/School';
import CampaignIcon from '@mui/icons-material/Campaign';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';

const PROJECT_ICONS = [
  { name: 'Folder', icon: FolderIcon, value: 'folder' },
  { name: 'Work', icon: WorkIcon, value: 'work' },
  { name: 'Code', icon: CodeIcon, value: 'code' },
  { name: 'Bug Report', icon: BugReportIcon, value: 'bug' },
  { name: 'Design', icon: DesignServicesIcon, value: 'design' },
  { name: 'Cloud', icon: CloudIcon, value: 'cloud' },
  { name: 'Storage', icon: StorageIcon, value: 'storage' },
  { name: 'Security', icon: SecurityIcon, value: 'security' },
  { name: 'Speed', icon: SpeedIcon, value: 'speed' },
  { name: 'Build', icon: BuildIcon, value: 'build' },
  { name: 'Science', icon: ScienceIcon, value: 'science' },
  { name: 'Rocket', icon: RocketLaunchIcon, value: 'rocket' },
  { name: 'Lightbulb', icon: LightbulbIcon, value: 'lightbulb' },
  { name: 'School', icon: SchoolIcon, value: 'school' },
  { name: 'Campaign', icon: CampaignIcon, value: 'campaign' },
  { name: 'Trending', icon: TrendingUpIcon, value: 'trending' },
  { name: 'Dashboard', icon: DashboardIcon, value: 'dashboard' },
  { name: 'Assignment', icon: AssignmentIcon, value: 'assignment' }
];

export default function ProjectTasks() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);

  useEffect(() => {
    loadProjectData();
    loadUsers();
  }, [projectId]);

  useEffect(() => {
    filterTasks();
  }, [tasks, statusFilter]);

  const loadProjectData = async () => {
    try {
      setLoading(true);
      const [projectRes, tasksRes] = await Promise.all([
        projectAPI.getProject(projectId),
        taskAPI.getTasks({ project: projectId })
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Failed to load project data', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      if (user.role === 'admin') {
        const response = await userAPI.getUsers({ role: 'manager' });
        setManagers(response.data.filter(m => m.isActive));
      } else if (user.role === 'manager') {
        const response = await userAPI.getUsers({ role: 'user' });
        setUsers(response.data.filter(u => u.isActive));
      }
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  const filterTasks = () => {
    if (statusFilter === 'all') {
      setFilteredTasks(tasks);
    } else {
      setFilteredTasks(tasks.filter(task => task.status === statusFilter));
    }
  };

  const getProjectIcon = (iconValue) => {
    const projectIconData = PROJECT_ICONS.find(i => i.value === iconValue) || PROJECT_ICONS[0];
    return projectIconData.icon;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'success',
      medium: 'info',
      high: 'warning',
      urgent: 'error'
    };
    return colors[priority] || 'default';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      'in-progress': 'info',
      completed: 'success',
      cancelled: 'error'
    };
    return colors[status] || 'default';
  };

  const handleEditTask = (task) => {
    setEditingTask({
      ...task,
      deadline: dayjs(task.deadline)
    });
    setEditDialogOpen(true);
  };

  const handleUpdateTask = async () => {
    try {
      await taskAPI.updateTask(editingTask._id, {
        ...editingTask,
        deadline: editingTask.deadline.toISOString()
      });
      setEditDialogOpen(false);
      setEditingTask(null);
      loadProjectData();
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskAPI.updateTask(taskId, { status: newStatus });
      loadProjectData();
    } catch (error) {
      console.error('Failed to update task status', error);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!project) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h6" color="error">Project not found</Typography>
      </Container>
    );
  }

  const ProjectIconComponent = getProjectIcon(project.icon);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header with back button and project info */}
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/tasks')}
            sx={{ mb: 2 }}
          >
            Back to Projects
          </Button>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                bgcolor: project.color,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <ProjectIconComponent fontSize="large" />
            </Box>
            <Box>
              <Typography variant="h4">{project.name}</Typography>
              {project.description && (
                <Typography variant="body2" color="textSecondary">
                  {project.description}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Actions and filters */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
            <TextField
              select
              label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 200 }}
              size="small"
            >
              <MenuItem value="all">All Tasks</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="in-progress">In Progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </TextField>

            {(user.role === 'admin' || user.role === 'manager') && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/tasks/create')}
              >
                Create Task
              </Button>
            )}
          </Box>
        </Box>

        {/* Tasks Grid */}
        {filteredTasks.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="textSecondary">
              No tasks found
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              {statusFilter === 'all'
                ? 'Create a task to get started'
                : `No ${statusFilter} tasks in this project`}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filteredTasks.map((task) => (
              <Grid item xs={12} sm={6} md={4} key={task._id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    '&:hover': { boxShadow: 4 }
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Priority and Status */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip
                        label={task.priority}
                        size="small"
                        color={getPriorityColor(task.priority)}
                      />
                      <Chip
                        label={task.status}
                        size="small"
                        color={getStatusColor(task.status)}
                      />
                    </Box>

                    {/* Title */}
                    <Typography
                      variant="h6"
                      gutterBottom
                      onClick={() => navigate(`/tasks/${task._id}`)}
                      sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                    >
                      {task.title}
                    </Typography>

                    {/* Description */}
                    <Typography variant="body2" color="textSecondary" paragraph>
                      {task.description?.substring(0, 100)}
                      {task.description?.length > 100 && '...'}
                    </Typography>

                    {/* Checklist Progress */}
                    {task.type === 'checklist' && task.checklist && (
                      <Typography variant="caption" display="block" sx={{ mb: 1 }}>
                        Checklist: {task.checklist.filter(i => i.completed).length}/{task.checklist.length} completed
                      </Typography>
                    )}

                    {/* Task Info */}
                    <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      <Typography variant="caption" display="block">
                        Assigned to: {task.assignedTo?.name || 'Unassigned'}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Created by: {task.createdBy?.name || 'Unknown'}
                      </Typography>
                      <Typography variant="caption" display="block" color="error">
                        Deadline: {new Date(task.deadline).toLocaleDateString()}
                      </Typography>
                    </Box>

                    {/* Action Buttons */}
                    {(user.role === 'admin' || user.role === 'manager') && (
                      <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <IconButton
                          size="small"
                          onClick={() => handleEditTask(task)}
                          sx={{ border: 1, borderColor: 'divider' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>

                        {task.status === 'pending' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleStatusChange(task._id, 'in-progress')}
                          >
                            Start
                          </Button>
                        )}

                        {task.status === 'in-progress' && (
                          <>
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              onClick={() => handleStatusChange(task._id, 'completed')}
                            >
                              Complete
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleStatusChange(task._id, 'cancelled')}
                            >
                              Cancel
                            </Button>
                          </>
                        )}

                        {task.status === 'completed' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleStatusChange(task._id, 'in-progress')}
                          >
                            Reopen
                          </Button>
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Edit Task Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit Task</DialogTitle>
          <DialogContent>
            {editingTask && (
              <Box sx={{ pt: 2 }}>
                <TextField
                  fullWidth
                  label="Title"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  margin="normal"
                />

                <TextField
                  fullWidth
                  label="Description"
                  value={editingTask.description}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  margin="normal"
                  multiline
                  rows={3}
                />

                <FormControl fullWidth margin="normal">
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })}
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth margin="normal">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={editingTask.status}
                    onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="in-progress">In Progress</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>

                <DateTimePicker
                  label="Deadline"
                  value={editingTask.deadline}
                  onChange={(newValue) => setEditingTask({ ...editingTask, deadline: newValue })}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: 'normal'
                    }
                  }}
                />

                {user.role === 'admin' && managers.length > 0 && (
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Assign To</InputLabel>
                    <Select
                      value={editingTask.assignedTo?._id || editingTask.assignedTo || ''}
                      onChange={(e) => setEditingTask({ ...editingTask, assignedTo: e.target.value })}
                    >
                      {managers.map((manager) => (
                        <MenuItem key={manager._id} value={manager._id}>
                          {manager.name} ({manager.email})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}

                {user.role === 'manager' && users.length > 0 && (
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Assign To</InputLabel>
                    <Select
                      value={editingTask.assignedTo?._id || editingTask.assignedTo || ''}
                      onChange={(e) => setEditingTask({ ...editingTask, assignedTo: e.target.value })}
                    >
                      {users.map((u) => (
                        <MenuItem key={u._id} value={u._id}>
                          {u.name} ({u.email})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateTask} variant="contained">
              Update Task
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </LocalizationProvider>
  );
}
