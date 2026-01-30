// src/services/api.js
import axios from 'axios';
import { API_BASE } from '../lib/AppUrl';
import { store } from '../redux/store';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Admin API calls
export const adminAPI = {
  // Dashboard
  getDashboardStats: () => api.get('/admin/dashboard'),
  
  // States
  getStates: () => api.get('/admin/states'),
  addState: (data) => api.post('/admin/states', data),
  updateState: (id, data) => api.put(`/admin/states/${id}`, data),
  
  // Doctors
  getDoctors: () => api.get('/admin/doctors'),
  addDoctor: (data) => api.post('/admin/doctors', data),
  updateDoctor: (id, data) => api.put(`/admin/doctors/${id}`, data),
  
  // Tests
  getTests: () => api.get('/admin/tests'),
  addTest: (data) => api.post('/admin/tests', data),
  updateTest: (id, data) => api.put(`/admin/tests/${id}`, data),
  
  // Packages
  getPackages: () => api.get('/admin/packages'),
  addPackage: (data) => api.post('/admin/packages', data),
  updatePackage: (id, data) => api.put(`/admin/packages/${id}`, data),
  
  // Orders
  getOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}`, data),
  
  // Prescriptions
  getPrescriptions: (params) => api.get('/admin/prescriptions', { params }),
  updatePrescriptionStatus: (id, data) => api.put(`/admin/prescriptions/${id}`, data),
  
  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  
  // Reports
  getReports: () => api.get('/admin/reports'),
  uploadReport: (data) => api.post('/admin/reports/upload', data),
};

export default api;