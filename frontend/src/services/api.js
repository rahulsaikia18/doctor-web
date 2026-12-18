
import axios from 'axios';
import { API_BASE } from '../lib/AppUrl';
import { store } from '../redux/store';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const testimonialService = {

  getTestimonials: (params) => api.get('/public/testimonials', { params }),

  getAllTestimonials: (params) => api.get('/admin/testimonials', { params }),

  getTestimonialById: (id) => api.get(`/admin/testimonials/${id}`),

  addTestimonial: (formData) => {
    const data = new FormData();

    Object.keys(formData).forEach(key => {
      if (formData[key] !== undefined && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    return api.post('/admin/testimonials', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  updateTestimonial: (id, formData) => {
    const data = new FormData();

    Object.keys(formData).forEach(key => {
      if (formData[key] !== undefined && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    return api.put(`/admin/testimonials/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  deleteTestimonial: (id) => api.delete(`/admin/testimonials/${id}`),

  toggleTestimonialStatus: (id) => api.patch(`/admin/testimonials/${id}/status`),

  bulkUpdateTestimonials: (testimonialIds, updates) =>
    api.put('/admin/testimonials/bulk/update', { testimonialIds, updates }),
};

export const adminAPI = {

  getDashboardStats: () => api.get('/admin/dashboard'),

  getStates: () => api.get('/admin/states'),
  addState: (data) => api.post('/admin/states', data),
  updateState: (id, data) => api.put(`/admin/states/${id}`, data),

  getDoctors: () => api.get('/admin/doctors'),
  addDoctor: (data) => api.post('/admin/doctors', data),
  updateDoctor: (id, data) => api.put(`/admin/doctors/${id}`, data),

  getTests: () => api.get('/admin/tests'),
  addTest: (data) => api.post('/admin/tests', data),
  updateTest: (id, data) => api.put(`/admin/tests/${id}`, data),

  getPackages: () => api.get('/admin/packages'),
  addPackage: (data) => api.post('/admin/packages', data),
  updatePackage: (id, data) => api.put(`/admin/packages/${id}`, data),

  getOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}`, data),

  getPrescriptions: (params) => api.get('/admin/prescriptions', { params }),
  updatePrescriptionStatus: (id, data) => api.put(`/admin/prescriptions/${id}`, data),

  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),

  getReports: () => api.get('/admin/reports'),
  uploadReport: (data) => api.post('/admin/reports/upload', data),
};

export default api;