import axios from 'axios';
import { AppUrl } from '../lib/AppUrl';

const API_BASE_URL =  `${AppUrl}/api`;

const packageApi = {

  getPopularPackages: async (limit = 10) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/packages/popular`, {
        params: { limit }
      });
      if (response.data && response.data.packages) {
        response.data.packages = response.data.packages.map(pkg => {
          const getFullUrl = (url) => url?.startsWith('http') ? url : (url ? `${AppUrl}${url.startsWith('/') ? '' : '/'}${url}` : null);
          return {
            ...pkg,
            image: getFullUrl(pkg.image)
          };
        });
      }
      return response.data;
    } catch (error) {
      console.error('Error fetching popular packages:', error);
      throw error;
    }
  },

  getAllPackages: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/packages`, { params });
      if (response.data && response.data.packages) {
        response.data.packages = response.data.packages.map(pkg => {
          const getFullUrl = (url) => url?.startsWith('http') ? url : (url ? `${AppUrl}${url.startsWith('/') ? '' : '/'}${url}` : null);
          return {
            ...pkg,
            image: getFullUrl(pkg.image)
          };
        });
      }
      return response.data;
    } catch (error) {
      console.error('Error fetching packages:', error);
      throw error;
    }
  },

  getPackageById: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/packages/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching package:', error);
      throw error;
    }
  },

  getCategories: async () => {
    try {

      const response = await axios.get(`${API_BASE_URL}/public/packages`);
      const packages = response.data.packages || [];
      const categories = [...new Set(packages.map(p => p.category).filter(Boolean))];
      return categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
};

export default packageApi;