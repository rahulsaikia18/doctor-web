const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * Create a Razorpay order
 * @param {Object} orderData - { amount (in paise), currency, receipt, notes }
 */
exports.createOrder = async (orderData) => {
  try {
    const options = {
      amount: Math.round(orderData.amount * 100), // Razorpay expects amount in paise
      currency: orderData.currency || 'INR',
      receipt: orderData.receipt,
      notes: orderData.notes || {},
    };
    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    const msg = error?.error?.description || error?.message || 'Razorpay order creation failed';
    throw new Error(`Razorpay API Error: ${msg}`);
  }
};

/**
 * Verify Razorpay payment signature (HMAC-SHA256)
 * Returns true if signature is valid, false otherwise.
 */
exports.verifySignature = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');
  return expectedSignature === razorpaySignature;
};

/**
 * Fetch a Razorpay order by ID
 */
exports.getOrder = async (razorpayOrderId) => {
  const order = await razorpay.orders.fetch(razorpayOrderId);
  return order;
};

/**
 * Fetch a Razorpay payment by ID
 */
exports.getPayment = async (razorpayPaymentId) => {
  const payment = await razorpay.payments.fetch(razorpayPaymentId);
  return payment;
};

/**
 * Initiate a refund for a payment
 * @param {string} razorpayPaymentId
 * @param {number} amount - refund amount in rupees (will be converted to paise)
 * @param {string} notes - optional reason
 */
exports.initiateRefund = async (razorpayPaymentId, amount, notes) => {
  const refund = await razorpay.payments.refund(razorpayPaymentId, {
    amount: Math.round(amount * 100), // paise
    notes: { reason: notes || 'Customer requested cancellation' },
  });
  return refund;
};

/**
 * Fetch a refund by ID
 */
exports.getRefund = async (razorpayPaymentId, refundId) => {
  const refund = await razorpay.payments.fetchRefund(razorpayPaymentId, refundId);
  return refund;
};
