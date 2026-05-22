import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);
export const register = (data: any) => api.post('/auth/register', data);
export const updatePassword = (newPassword: string) =>
  api.patch('/auth/update-password', { newPassword });

// Admin Dashboard
export const getAdminDashboard = () => api.get('/admin/dashboard');

// Users (Admin)
export const getUsers = (params?: any) => api.get('/users', { params });
export const createUser = (data: any) => api.post('/users', data);
export const getUserById = (id: number) => api.get(`/users/${id}`);

// Stores
export const getStores = (params?: any) => api.get('/stores', { params });
export const createStore = (data: any) => api.post('/stores', data);
export const getStoreById = (id: number) => api.get(`/stores/${id}`);
export const getOwnerDashboard = () => api.get('/stores/owner-dashboard');

// Ratings
export const submitRating = (data: { storeId: number; value: number }) =>
  api.post('/ratings', data);
export const updateRating = (id: number, value: number) =>
  api.patch(`/ratings/${id}`, { value });

export default api;
