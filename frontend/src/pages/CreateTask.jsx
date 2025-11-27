import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  Box,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Alert,
  Autocomplete
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddIcon from '@mui/icons-material/Add';
import dayjs from 'dayjs';
import { taskAPI, userAPI, projectAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CreateTask() {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'text',
    project: '',
    assignedTo: '',
    deadline: dayjs().add(1, 'day'),
    priority: 'medium',
    tags: []
  });
  const [checklist, setChecklist] = useState([]);
  const [checklistInput, setChecklistInput] = useState('');
  const [files, setFiles] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProjects();
    if (currentUser.role === 'admin') {
      loadManagers();
    } else {
      loadUsers();
    }
  }, []);

  useEffect(() => {
    if (formData.title.length >= 2) {
      loadSuggestions(formData.title);
    }
  }, [formData.title]);

  const loadProjects = async () => {
    try {
      const response = await projectAPI.getProjects();
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to load projects', error);
    }
  };

  const loadManagers = async () => {
    try {
      const response = await userAPI.getUsers({ role: 'manager' });
      setManagers(response.data.filter(m => m.isActive));
    } catch (error) {
      console.error('Failed to load managers', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await userAPI.getUsers({ role: 'user' });
      setUsers(response.data.filter(u => u.isActive));
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  const loadSuggestions = async (query) => {
    try {
      const response = await taskAPI.getTaskSuggestions(query);
      setSuggestions(response.data);
    } catch (error) {
      console.error('Failed to load suggestions', error);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setFiles([...files, ...acceptedFiles]);
    },
    accept: {
      'image/*': [],
      'application/pdf': [],
      'application/msword': [],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [],
      'audio/*': [],
      'video/*': []
    },
    maxSize: 50 * 1024 * 1024
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const addChecklistItem = () => {
    if (checklistInput.trim()) {
      setChecklist([...checklist, checklistInput.trim()]);
      setChecklistInput('');
    }
  };

  const removeChecklistItem = (index) => {
    setChecklist(checklist.filter((_, i) => i !== index));
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.project) {
      setError('Please select a project');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('type', formData.type);
      data.append('project', formData.project);
      data.append('assignedTo', formData.assignedTo);
      data.append('deadline', formData.deadline.toISOString());
      data.append('priority', formData.priority);

      if (formData.type === 'checklist') {
        data.append('checklist', JSON.stringify(checklist));
      }

      files.forEach((file) => {
        data.append('files', file);
      });

      await taskAPI.createTask(data);
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Create New Task
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Autocomplete
            freeSolo
            options={suggestions}
            value={formData.title}
            onInputChange={(e, value) => handleChange('title', value)}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                label="Task Title"
                margin="normal"
                required
              />
            )}
          />

          <TextField
            fullWidth
            label="Description"
            multiline
            rows={4}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            margin="normal"
          />

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Project</InputLabel>
            <Select
              value={formData.project}
              onChange={(e) => handleChange('project', e.target.value)}
            >
              {projects.map((project) => (
                <MenuItem key={project._id} value={project._id}>
                  {project.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            select
            label="Task Type"
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            margin="normal"
          >
            <MenuItem value="text">Simple Task</MenuItem>
            <MenuItem value="checklist">Checklist Task</MenuItem>
          </TextField>

          {formData.type === 'checklist' && (
            <Box sx={{ mt: 2, mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Checklist Items
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  placeholder="Enter checklist item"
                  value={checklistInput}
                  onChange={(e) => setChecklistInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
                />
                <Button
                  variant="outlined"
                  onClick={addChecklistItem}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              <List>
                {checklist.map((item, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={item} />
                    <ListItemSecondaryAction>
                      <IconButton edge="end" onClick={() => removeChecklistItem(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          <FormControl fullWidth margin="normal">
            <InputLabel>Assign To</InputLabel>
            <Select
              value={formData.assignedTo}
              onChange={(e) => handleChange('assignedTo', e.target.value)}
              required
            >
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
            </Select>
          </FormControl>

          <DateTimePicker
            label="Deadline"
            value={formData.deadline}
            onChange={(newValue) => handleChange('deadline', newValue)}
            slotProps={{
              textField: {
                fullWidth: true,
                margin: 'normal',
                required: true
              }
            }}
          />

          <TextField
            fullWidth
            select
            label="Priority"
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            margin="normal"
          >
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="urgent">Urgent</MenuItem>
          </TextField>

          <Box sx={{ mt: 3, mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Attachments
            </Typography>
            <Box
              {...getRootProps()}
              sx={{
                border: 2,
                borderStyle: 'dashed',
                borderColor: isDragActive ? 'primary.main' : 'grey.400',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: isDragActive ? 'action.hover' : 'background.paper'
              }}
            >
              <input {...getInputProps()} />
              <CloudUploadIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
              <Typography>
                {isDragActive
                  ? 'Drop files here...'
                  : 'Drag & drop files here, or click to select files'}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Supports: Images, PDFs, Documents, Audio, Video (Max 50MB)
              </Typography>
            </Box>

            {files.length > 0 && (
              <Box sx={{ mt: 2 }}>
                {files.map((file, index) => (
                  <Chip
                    key={index}
                    label={`${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`}
                    onDelete={() => removeFile(index)}
                    sx={{ mr: 1, mb: 1 }}
                  />
                ))}
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/tasks')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
