const Razorpay = require('razorpay');
const crypto = require('crypto');

let razorpayInstance = null;

function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured');
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

exports.createOrder = async (orderData) => {
  try {
    const razorpay = getRazorpayClient();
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
  if (!process.env.RAZORPAY_KEY_SECRET || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const providedBuf = Buffer.from(String(razorpaySignature), 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
};

exports.getOrder = async (razorpayOrderId) => {
  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.fetch(razorpayOrderId);
  return order;
};

exports.getPayment = async (razorpayPaymentId) => {
  const razorpay = getRazorpayClient();
  const payment = await razorpay.payments.fetch(razorpayPaymentId);
  return payment;
};

exports.initiateRefund = async (razorpayPaymentId, amount, notes) => {
  const razorpay = getRazorpayClient();
  const refund = await razorpay.payments.refund(razorpayPaymentId, {
    amount: Math.round(amount * 100),
    notes: { reason: notes || 'Customer requested cancellation' },
  });
  return refund;
};

exports.getRefund = async (razorpayPaymentId, refundId) => {
  const razorpay = getRazorpayClient();
  const refund = await razorpay.payments.fetchRefund(razorpayPaymentId, refundId);
  return refund;
};
