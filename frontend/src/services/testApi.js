
import axios from 'axios';
import { AppUrl } from '../lib/AppUrl';

const api = axios.create({
  baseURL:`${AppUrl}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response || error.message);

    if (error.response) {
      switch (error.response.status) {
        case 401:

          localStorage.removeItem('token');
          window.location.href = '/';
          break;
        case 403:

          console.error('Access denied');
          break;
        case 404:

          console.error('Resource not found');
          break;
        case 500:

          console.error('Server error occurred');
          break;
        default:
          console.error('An error occurred');
      }
    } else if (error.request) {

      console.error('No response from server. Please check your connection.');
    } else {

      console.error('Request setup error:', error.message);
    }

    return Promise.reject(error);
  }
);

export const testApi = {

  getTests: async (params = {}) => {
    try {
      const response = await api.get('/admin/tests', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getTestById: async (id) => {
    try {
      const response = await api.get(`/admin/tests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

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

  deleteTest: async (id) => {
    try {
      const response = await api.delete(`/admin/tests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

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

  public: {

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