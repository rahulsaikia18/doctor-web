import api from './pubAPI';

const userApi = {

  getProfile: async () => {
    try {
      const response = await api.get('/user/profile');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  updateProfile: async (data) => {
    try {
      const response = await api.put('/user/profile', data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getAddresses: async () => {
    try {
      const response = await api.get('/user/addresses');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  addAddress: async (data) => {
    try {
      const response = await api.post('/user/addresses', data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  updateAddress: async (id, data) => {
    try {
      const response = await api.put(`/user/addresses/${id}`, data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  deleteAddress: async (id) => {
    try {
      const response = await api.delete(`/user/addresses/${id}`);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getMembers: async () => {
    try {
      const response = await api.get('/user/members');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  addMember: async (data) => {
    try {
      const response = await api.post('/user/members', data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  updateMember: async (id, data) => {
    try {
      const response = await api.put(`/user/members/${id}`, data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  deleteMember: async (id) => {
    try {
      const response = await api.delete(`/user/members/${id}`);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getOrders: async () => {
    try {
      const response = await api.get('/user/orders');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getOrderById: async (id) => {
    try {
      const response = await api.get(`/user/orders/${id}`);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getReports: async () => {
    try {
      const response = await api.get('/user/reports');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  downloadReport: async (orderId, reportId) => {
    try {
      const response = await api.get(`/user/reports/download/${orderId}/${reportId}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  getDashboardStats: async () => {
    try {
      const response = await api.get('/user/dashboard');
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  changePassword: async (data) => {
    try {
      const response = await api.post('/user/change-password', data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  submitHomeCollection: async (data) => {
    try {
      const response = await api.post('/user/home-collection', data);
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  }
};

export default userApi;