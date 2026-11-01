import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const taskService = {
  getAll: () => api.get('/tasks').then(r => r.data),
  create: (data) => api.post('/tasks', data).then(r => r.data),
  update: (id, data) => api.patch(`/tasks/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/tasks/${id}`).then(r => r.data),
};

export const foodService = {
  getAll: () => api.get('/food').then(r => r.data),
  create: (data) => api.post('/food', data).then(r => r.data),
  delete: (id) => api.delete(`/food/${id}`).then(r => r.data),
};

export const sleepService = {
  getLatest: () => api.get('/sleep/latest').then(r => r.data),
  create: (data) => api.post('/sleep', data).then(r => r.data),
};
