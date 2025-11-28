import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
  getProfile: (userId) => api.get(`/auth/profile/${userId}`)
};

export const deviceService = {
  getAll: () => api.get('/devices'),
  getById: (id) => api.get(`/devices/${id}`),
  create: (data) => api.post('/devices', data),
  update: (id, data) => api.put(`/devices/${id}`, data),
  delete: (id) => api.delete(`/devices/${id}`),
  execute: (id, command, parameters) => api.post(`/devices/${id}/execute`, { command, parameters }),
  getStatus: (id) => api.get(`/devices/${id}/status`),
  configure: (id, configuration) => api.post(`/devices/${id}/configure`, { configuration })
};

export const logsService = {
  getAll: (params) => api.get('/logs', { params }),
  getByDevice: (deviceId, params) => api.get(`/logs/device/${deviceId}`, { params }),
  getStats: () => api.get('/logs/stats/summary'),
  cleanup: () => api.delete('/logs/cleanup')
};

export default api;
