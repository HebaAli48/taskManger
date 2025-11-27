import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/me'),
  setPassword: (data) => apiClient.post('/auth/set-password', data),
};

// Task API
export const taskAPI = {
  createTask: (formData) => apiClient.post('/tasks', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getTasks: (params) => apiClient.get('/tasks', { params }),
  getTask: (id) => apiClient.get(`/tasks/${id}`),
  updateTask: (id, data) => apiClient.put(`/tasks/${id}`, data),
  updateTaskStatus: (id, status) => apiClient.patch(`/tasks/${id}/status`, { status }),
  updateChecklistItem: (taskId, itemId, completed) =>
    apiClient.patch(`/tasks/${taskId}/checklist/${itemId}`, { completed }),
  deleteTask: (id) => apiClient.delete(`/tasks/${id}`),
  getTaskSuggestions: (query) => apiClient.get('/tasks/suggestions', { params: { query } }),
};

// User API
export const userAPI = {
  getUsers: (params) => apiClient.get('/users', { params }),
  createUser: (data) => apiClient.post('/users', data),
  updateUser: (id, data) => apiClient.put(`/users/${id}`, data),
  deleteUser: (id) => apiClient.delete(`/users/${id}`),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => apiClient.get('/notifications', { params }),
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.patch('/notifications/read-all'),
};

// Admin API
export const adminAPI = {
  getAuditLogs: (params) => apiClient.get('/admin/audit-logs', { params }),
  getDashboardStats: () => apiClient.get('/admin/dashboard-stats'),
};

// Project API
export const projectAPI = {
  createProject: (data) => apiClient.post('/projects', data),
  getProjects: (params) => apiClient.get('/projects', { params }),
  getProject: (id) => apiClient.get(`/projects/${id}`),
  updateProject: (id, data) => apiClient.put(`/projects/${id}`, data),
  deleteProject: (id) => apiClient.delete(`/projects/${id}`),
  addManager: (id, managerId) => apiClient.post(`/projects/${id}/managers`, { managerId }),
  removeManager: (id, managerId) => apiClient.delete(`/projects/${id}/managers/${managerId}`),
  getProjectTasks: (id) => apiClient.get(`/projects/${id}/tasks`),
  getProjectUsers: (id) => apiClient.get(`/projects/${id}/users`),
};

export default apiClient;
