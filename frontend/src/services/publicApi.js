import api from './pubAPI'; // assuming you have an axios instance configured

const publicApi = {
  // Get all active states
  getStates: async () => {
    try {
      const response = await api.get('/public/states');
      return response.data;
    } catch (error) {
      console.error('Error fetching states:', error);
      return { success: false, message: error.message };
    }
  },

  // Get cities by state ID
  getCities: async (stateId) => {
    try {
      const response = await api.get(`/public/cities/${stateId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching cities:', error);
      return { success: false, message: error.message };
    }
  },

  // Search across tests, packages, doctors
  search: async (query, state, type) => {
    try {
      const response = await api.get('/public/search', { params: { query, state, type } });
      return response.data;
    } catch (error) {
      console.error('Error searching:', error);
      return { success: false, message: error.message };
    }
  },

  // Get all doctors with filters
  getDoctors: async (params = {}) => {
    try {
      const response = await api.get('/public/doctors', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching doctors:', error);
      return { success: false, message: error.message };
    }
  },

  // Get doctor by ID
  getDoctorById: async (id) => {
    try {
      const response = await api.get(`/public/doctors/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching doctor:', error);
      return { success: false, message: error.message };
    }
  },

  // Get all tests with filters (for Test page)
  getAllTests: async (params = {}) => {
    try {
      const response = await api.get('/public/tests/all', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching tests:', error);
      return { success: false, message: error.message };
    }
  },

  // Get test by ID or slug
  getTestById: async (id) => {
    try {
      const response = await api.get(`/public/tests/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test:', error);
      return { success: false, message: error.message };
    }
  },

  // Get popular tests for homepage
  getPopularTests: async (limit = 12) => {
    try {
      const response = await api.get('/public/tests/popular', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Error fetching popular tests:', error);
      return { success: false, message: error.message };
    }
  },

  // Get all packages
  getPackages: async (params = {}) => {
    try {
      const response = await api.get('/public/packages', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching packages:', error);
      return { success: false, message: error.message };
    }
  },

  // Get package by ID
  getPackageById: async (id) => {
    try {
      const response = await api.get(`/public/packages/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching package:', error);
      return { success: false, message: error.message };
    }
  },

  // Get popular packages for homepage
  getPopularPackages: async (limit = 10) => {
    try {
      const response = await api.get('/public/packages/popular', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Error fetching popular packages:', error);
      return { success: false, message: error.message };
    }
  },

  // Get all testimonials
  getAllTestimonials: async () => {
    try {
      const response = await api.get('/public/testimonials');
      return response.data;
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      return { success: false, message: error.message };
    }
  },

  // Get about content
  getAboutContent: async () => {
    try {
      const response = await api.get('/public/about');
      return response.data;
    } catch (error) {
      console.error('Error fetching about content:', error);
      return { success: false, message: error.message };
    }
  },

  // Get branches
  getBranches: async () => {
    try {
      const response = await api.get('/public/branches');
      return response.data;
    } catch (error) {
      console.error('Error fetching branches:', error);
      return { success: false, message: error.message };
    }
  },

  // Upload prescription
  uploadPrescription: async (formData) => {
    try {
      const response = await api.post('/public/prescriptions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading prescription:', error);
      return { success: false, message: error.message };
    }
  },

  // Submit home collection request
  submitHomeCollection: async (data) => {
    try {
      const response = await api.post('/public/home-collection', data);
      return response.data;
    } catch (error) {
      console.error('Error submitting home collection:', error);
      return { success: false, message: error.message };
    }
  },

  // Get privacy policy
  getPrivacyPolicy: async () => {
    try {
      const response = await api.get('/public/privacy-policy');
      return response.data;
    } catch (error) {
      console.error('Error fetching privacy policy:', error);
      return { success: false, message: error.message };
    }
  },

  // Get terms
  getTerms: async () => {
    try {
      const response = await api.get('/public/terms');
      return response.data;
    } catch (error) {
      console.error('Error fetching terms:', error);
      return { success: false, message: error.message };
    }
  },

  // Get disclaimer
  getDisclaimer: async () => {
    try {
      const response = await api.get('/public/disclaimer');
      return response.data;
    } catch (error) {
      console.error('Error fetching disclaimer:', error);
      return { success: false, message: error.message };
    }
  }
};

export default publicApi;