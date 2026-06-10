// src/services/api.js
import axios from 'axios';
import { AppUrl } from '../lib/AppUrl';

// Create axios instance with default config
const api = axios.create({
  baseURL:`${AppUrl}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response || error.message);
    
    // Handle specific error cases
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          window.location.href = '/';
          break;
        case 403:
          // Forbidden - show access denied message
          console.error('Access denied');
          break;
        case 404:
          // Not found - show appropriate message
          console.error('Resource not found');
          break;
        case 500:
          // Server error - show generic error
          console.error('Server error occurred');
          break;
        default:
          console.error('An error occurred');
      }
    } else if (error.request) {
      // Request was made but no response
      console.error('No response from server. Please check your connection.');
    } else {
      // Something happened in setting up the request
      console.error('Request setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Test API specific functions
export const testApi = {
  // Get all tests with filters
  getTests: async (params = {}) => {
    try {
      const response = await api.get('/admin/tests', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get test by ID
  getTestById: async (id) => {
    try {
      const response = await api.get(`/admin/tests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Add new test
  addTest: async (formData) => {
    try {
      const response = await api.post('/admin/tests', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Update test
  updateTest: async (id, formData) => {
    try {
      const response = await api.put(`/admin/tests/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Delete test
  deleteTest: async (id) => {
    try {
      const response = await api.delete(`/admin/tests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Export tests
  exportTests: async (format = 'csv') => {
    try {
      const response = await api.get('/admin/tests/export', {
        params: { format },
        responseType: format === 'csv' ? 'blob' : 'json'
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Public API endpoints
  public: {
    // Get popular tests for homepage
    getPopularTests: async (limit = 12) => {
      try {
        const response = await api.get('/public/tests/popular', { params: { limit } });
        if (response.data && response.data.tests) {
          response.data.tests = response.data.tests.map(test => {
            const getFullUrl = (url) => url?.startsWith('http') ? url : (url ? `${AppUrl}${url.startsWith('/') ? '' : '/'}${url}` : null);
            return {
              ...test,
              icon: getFullUrl(test.icon),
              image: getFullUrl(test.image)
            };
          });
        }
        return response.data;
      } catch (error) {
        return {
          success: false,
          tests: [],
          count: 0
        };
      }
    },
    
    // Get all tests with filters
    getAllTests: async (params = {}) => {
      try {
        const response = await api.get('/public/tests/all', { params });
        if (response.data && response.data.tests) {
          response.data.tests = response.data.tests.map(test => {
            const getFullUrl = (url) => url?.startsWith('http') ? url : (url ? `${AppUrl}${url.startsWith('/') ? '' : '/'}${url}` : null);
            return {
              ...test,
              icon: getFullUrl(test.icon),
              image: getFullUrl(test.image)
            };
          });
        }
        return response.data;
      } catch (error) {
        return {
          success: false,
          tests: [],
          categories: [],
          count: 0,
          total: 0,
          totalPages: 1,
          currentPage: 1
        };
      }
    },
    
    // Get test by ID or slug
    getTestById: async (id) => {
      try {
        const response = await api.get(`/public/tests/${id}`);
        return response.data;
      } catch (error) {
        throw error;
      }
    }
  }
};

export default testApi;