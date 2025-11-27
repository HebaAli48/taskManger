import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  CircularProgress,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Import icons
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

export default function Tasks() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getProjects();
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to load projects', error);
    } finally {
      setLoading(false);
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

  const getProjectIcon = (iconValue) => {
    const projectIconData = PROJECT_ICONS.find(i => i.value === iconValue) || PROJECT_ICONS[0];
    return projectIconData.icon;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4">Projects</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Click on a project to view its tasks
        </Typography>
      </Box>

      {projects.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="textSecondary">
            No projects found
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {user.role === 'admin' ? 'Create a project to get started' : 'Contact your admin to create projects'}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => {
            const ProjectIconComponent = getProjectIcon(project.icon);
            const taskStats = project.taskStats || { total: 0, pending: 0, 'in-progress': 0, completed: 0, cancelled: 0 };

            return (
              <Grid item xs={12} sm={6} md={4} key={project._id}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: 6,
                      transform: 'translateY(-4px)'
                    }
                  }}
                  onClick={() => navigate(`/projects/${project._id}/tasks`)}
                >
                  <CardContent>
                    {/* Icon and Name */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          bgcolor: project.color,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          flexShrink: 0
                        }}
                      >
                        <ProjectIconComponent fontSize="large" />
                      </Box>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="h6" sx={{
                          fontWeight: 'bold',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {project.name}
                        </Typography>
                        <Chip
                          label={project.status}
                          size="small"
                          color={getStatusColor(project.status)}
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>

                    {/* Description */}
                    {project.description && (
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{
                          mb: 2,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: '40px'
                        }}
                      >
                        {project.description}
                      </Typography>
                    )}

                    {/* Task Statistics */}
                    <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Task Statistics
                      </Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="caption" display="block" color="textSecondary">
                            Total: <strong>{taskStats.total || 0}</strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" display="block" color="warning.main">
                            Pending: <strong>{taskStats.pending || 0}</strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" display="block" color="info.main">
                            In Progress: <strong>{taskStats['in-progress'] || 0}</strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" display="block" color="success.main">
                            Completed: <strong>{taskStats.completed || 0}</strong>
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    {/* Managers */}
                    {project.managers && project.managers.length > 0 && (
                      <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                        <Typography variant="caption" display="block" color="textSecondary">
                          Managers: {project.managers.map(m => m.name).join(', ')}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}
