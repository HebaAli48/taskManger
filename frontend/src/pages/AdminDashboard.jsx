import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Tabs,
  Tab,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FolderIcon from '@mui/icons-material/Folder';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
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
import { projectAPI, userAPI, adminAPI } from '../services/api';

// Project icons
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
  { name: 'Assignment', icon: AssignmentIcon, value: 'assignment' },
];

// Project colors (12 main colors)
const PROJECT_COLORS = [
  { name: 'Blue', value: '#2196F3' },
  { name: 'Red', value: '#F44336' },
  { name: 'Green', value: '#4CAF50' },
  { name: 'Orange', value: '#FF9800' },
  { name: 'Purple', value: '#9C27B0' },
  { name: 'Pink', value: '#E91E63' },
  { name: 'Teal', value: '#009688' },
  { name: 'Indigo', value: '#3F51B5' },
  { name: 'Cyan', value: '#00BCD4' },
  { name: 'Amber', value: '#FFC107' },
  { name: 'Deep Purple', value: '#673AB7' },
  { name: 'Brown', value: '#795548' },
];

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function AdminDashboard() {
  const [tabValue, setTabValue] = useState(0);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({});
  const [managers, setManagers] = useState([]);
  const [users, setUsers] = useState([]);
  const [projectStatusFilter, setProjectStatusFilter] = useState(''); // Empty = all projects

  // Dialog states
  const [openProjectDialog, setOpenProjectDialog] = useState(false);
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    managers: [],
    icon: 'folder',
    color: '#2196F3'
  });
  const [editingProject, setEditingProject] = useState(null);

  useEffect(() => {
    loadData();
  }, [projectStatusFilter]);

  const loadData = async () => {
    try {
      const params = projectStatusFilter ? { status: projectStatusFilter } : {};

      const [projectsRes, statsRes, managersRes, usersRes] = await Promise.all([
        projectAPI.getProjects(params),
        adminAPI.getDashboardStats(),
        userAPI.getUsers({ role: 'manager' }),
        userAPI.getUsers()
      ]);

      setProjects(projectsRes.data);
      setStats(statsRes.data);
      setManagers(managersRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleOpenProjectDialog = (project = null) => {
    if (project) {
      setEditingProject(project);
      setProjectForm({
        name: project.name,
        description: project.description || '',
        managers: project.managers.map(m => m._id),
        icon: project.icon || 'folder',
        color: project.color || '#2196F3'
      });
    } else {
      setEditingProject(null);
      setProjectForm({
        name: '',
        description: '',
        managers: [],
        icon: 'folder',
        color: '#2196F3'
      });
    }
    setOpenProjectDialog(true);
  };

  const handleCloseProjectDialog = () => {
    setOpenProjectDialog(false);
    setEditingProject(null);
  };

  const handleSaveProject = async () => {
    try {
      if (editingProject) {
        await projectAPI.updateProject(editingProject._id, projectForm);
      } else {
        await projectAPI.createProject(projectForm);
      }
      handleCloseProjectDialog();
      loadData();
    } catch (error) {
      console.error('Failed to save project', error);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectAPI.deleteProject(projectId);
        loadData();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete project');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      'on-hold': 'warning',
      completed: 'info',
      archived: 'default'
    };
    return colors[status] || 'default';
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FolderIcon color="primary" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Projects
                  </Typography>
                  <Typography variant="h4">{projects.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AssignmentIcon color="primary" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Total Tasks
                  </Typography>
                  <Typography variant="h4">{stats.overview?.totalTasks || 0}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PeopleIcon color="primary" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Total Users
                  </Typography>
                  <Typography variant="h4">{stats.overview?.totalUsers || 0}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PeopleIcon color="secondary" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Managers
                  </Typography>
                  <Typography variant="h4">{managers.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Projects" icon={<FolderIcon />} iconPosition="start" />
          <Tab label="All Tasks" icon={<AssignmentIcon />} iconPosition="start" />
          <Tab label="All Users" icon={<PeopleIcon />} iconPosition="start" />
        </Tabs>

        {/* Projects Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h6">Projects</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={projectStatusFilter}
                  label="Status Filter"
                  onChange={(e) => setProjectStatusFilter(e.target.value)}
                >
                  <MenuItem value="">All Projects</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="on-hold">On Hold</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="archived">Archived</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenProjectDialog()}
              >
                Create Project
              </Button>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Managers</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.map((project) => {
                  const projectIconData = PROJECT_ICONS.find(i => i.value === project.icon) || PROJECT_ICONS[0];
                  const ProjectIconComponent = projectIconData.icon;

                  return (
                  <TableRow key={project._id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 1,
                            bgcolor: project.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white'
                          }}
                        >
                          <ProjectIconComponent fontSize="small" />
                        </Box>
                        <Typography fontWeight="medium">{project.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{project.description || 'N/A'}</TableCell>
                    <TableCell>
                      {project.managers.map(m => (
                        <Chip key={m._id} label={m.name} size="small" sx={{ mr: 0.5 }} />
                      ))}
                    </TableCell>
                    <TableCell>
                      <Chip label={project.status} size="small" color={getStatusColor(project.status)} />
                    </TableCell>
                    <TableCell>
                      {new Date(project.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpenProjectDialog(project)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteProject(project._id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tasks Tab */}
        <TabPanel value={tabValue} index={1}>
          <Typography variant="body1">All tasks view - See implementation guide</Typography>
        </TabPanel>

        {/* Users Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>All Users</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip label={user.role} size="small" color="primary" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={user.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Project Dialog */}
      <Dialog open={openProjectDialog} onClose={handleCloseProjectDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Project Name"
            value={projectForm.name}
            onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Description"
            value={projectForm.description}
            onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Managers</InputLabel>
            <Select
              multiple
              value={projectForm.managers}
              onChange={(e) => setProjectForm({ ...projectForm, managers: e.target.value })}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((id) => {
                    const manager = managers.find(m => m._id === id);
                    return <Chip key={id} label={manager?.name} size="small" />;
                  })}
                </Box>
              )}
            >
              {managers.filter(manager => manager.isActive).map((manager) => (
                <MenuItem key={manager._id} value={manager._id}>
                  {manager.name} ({manager.email})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Icon Selection */}
          <Box sx={{ mt: 3, mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Project Icon
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {PROJECT_ICONS.map((iconItem) => {
                const IconComponent = iconItem.icon;
                return (
                  <IconButton
                    key={iconItem.value}
                    onClick={() => setProjectForm({ ...projectForm, icon: iconItem.value })}
                    sx={{
                      border: 2,
                      borderColor: projectForm.icon === iconItem.value ? 'primary.main' : 'grey.300',
                      bgcolor: projectForm.icon === iconItem.value ? 'primary.light' : 'transparent',
                      '&:hover': { bgcolor: 'primary.light' }
                    }}
                  >
                    <IconComponent />
                  </IconButton>
                );
              })}
            </Box>
          </Box>

          {/* Color Selection */}
          <Box sx={{ mt: 3, mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Project Color
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {PROJECT_COLORS.map((colorItem) => (
                <IconButton
                  key={colorItem.value}
                  onClick={() => setProjectForm({ ...projectForm, color: colorItem.value })}
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: colorItem.value,
                    border: 3,
                    borderColor: projectForm.color === colorItem.value ? 'grey.800' : 'grey.300',
                    '&:hover': { opacity: 0.8 }
                  }}
                  title={colorItem.name}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseProjectDialog}>Cancel</Button>
          <Button onClick={handleSaveProject} variant="contained">
            {editingProject ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
