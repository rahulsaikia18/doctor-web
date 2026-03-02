import api from './api';

const bookingApi = {
  initiateBooking: (data) => api.post('/booking/initiate', data),
  getSlots: (date, packageId) => api.get('/booking/slots', { params: { date, packageId } }),
  confirmBooking: (data) => api.post('/booking/confirm', data)
};

export default bookingApi;