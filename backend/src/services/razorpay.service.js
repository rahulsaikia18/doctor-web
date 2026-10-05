const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (orderData) => {
  try {
    const options = {
      amount: Math.round(orderData.amount * 100),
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

exports.verifySignature = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');
  return expectedSignature === razorpaySignature;
};

exports.getOrder = async (razorpayOrderId) => {
  const order = await razorpay.orders.fetch(razorpayOrderId);
  return order;
};

exports.getPayment = async (razorpayPaymentId) => {
  const payment = await razorpay.payments.fetch(razorpayPaymentId);
  return payment;
};

exports.initiateRefund = async (razorpayPaymentId, amount, notes) => {
  const refund = await razorpay.payments.refund(razorpayPaymentId, {
    amount: Math.round(amount * 100),
    notes: { reason: notes || 'Customer requested cancellation' },
  });
  return refund;
};

exports.getRefund = async (razorpayPaymentId, refundId) => {
  const refund = await razorpay.payments.fetchRefund(razorpayPaymentId, refundId);
  return refund;
};
