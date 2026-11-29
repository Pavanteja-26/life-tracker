import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lt_token');
      localStorage.removeItem('lt_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────
export const authService = {
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login: (data) => api.post('/auth/login', data).then(r => r.data),
  logout: () => api.post('/auth/logout').then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
};

// ── Users ─────────────────────────────────────────
export const userService = {
  getProfile: () => api.get('/users/profile').then(r => r.data),
  updateProfile: (data) => api.patch('/users/profile', data).then(r => r.data),
  changePassword: (data) => api.patch('/users/password', data).then(r => r.data),
};

// ── Tasks ─────────────────────────────────────────
export const taskService = {
  getAll: (params) => api.get('/tasks', { params }).then(r => r.data.data),
  create: (data) => api.post('/tasks', data).then(r => r.data.data),
  update: (id, data) => api.patch(`/tasks/${id}`, data).then(r => r.data.data),
  delete: (id) => api.delete(`/tasks/${id}`).then(r => r.data),
};

// ── Food ──────────────────────────────────────────
export const foodService = {
  getAll: (params) => api.get('/food', { params }).then(r => r.data.data),
  create: (data) => api.post('/food', data).then(r => r.data.data),
  update: (id, data) => api.patch(`/food/${id}`, data).then(r => r.data.data),
  delete: (id) => api.delete(`/food/${id}`).then(r => r.data),
};

// ── Sleep ─────────────────────────────────────────
export const sleepService = {
  getAll: () => api.get('/sleep').then(r => r.data.data),
  getLatest: () => api.get('/sleep/latest').then(r => r.data.data),
  create: (data) => api.post('/sleep', data).then(r => r.data.data),
  update: (id, data) => api.patch(`/sleep/${id}`, data).then(r => r.data.data),
  delete: (id) => api.delete(`/sleep/${id}`).then(r => r.data),
};

// ── Habits ────────────────────────────────────────
export const habitService = {
  getAll: () => api.get('/habits').then(r => r.data.data),
  create: (data) => api.post('/habits', data).then(r => r.data.data),
  update: (id, data) => api.patch(`/habits/${id}`, data).then(r => r.data.data),
  delete: (id) => api.delete(`/habits/${id}`).then(r => r.data),
  complete: (id) => api.post(`/habits/${id}/complete`).then(r => r.data),
  getHistory: (id) => api.get(`/habits/${id}/history`).then(r => r.data.data),
};

// ── Analytics ─────────────────────────────────────
export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard').then(r => r.data.data),
  getWeekly: () => api.get('/analytics/weekly').then(r => r.data.data),
  getMonthly: () => api.get('/analytics/monthly').then(r => r.data.data),
};

export default api;
