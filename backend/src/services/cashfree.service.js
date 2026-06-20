const axios = require('axios');

// const CF_API_URL = process.env.CASHFREE_API_URL || 'https://api.cashfree.com/pg';
const CF_API_URL = process.env.CASHFREE_API_URL || 'https://sandbox.cashfree.com/pg';
const CF_APP_ID = process.env.CASHFREE_APP_ID;
const CF_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;

const cashfree = axios.create({
  baseURL: CF_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-api-version': '2022-09-01',
    'x-client-id': CF_APP_ID,
    'x-client-secret': CF_SECRET_KEY
  }
});

exports.createOrder = async (orderData) => {
  try {
    const response = await cashfree.post('/orders', orderData);
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(`Cashfree API Error: ${error.response.data.message || 'Payment initiation failed'}`);
    }
    throw error;
  }
};

exports.getOrder = async (orderId) => {
  const response = await cashfree.get(`/orders/${orderId}`);
  return response.data;
};

exports.initiateRefund = async (orderId, refundData) => {
  const response = await cashfree.post(`/orders/${orderId}/refunds`, refundData);
  return response.data;
};

exports.getRefund = async (orderId, refundId) => {
  const response = await cashfree.get(`/orders/${orderId}/refunds/${refundId}`);
  return response.data;
};