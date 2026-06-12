// src/controllers/payment.controller.js
const Order = require('../models/order.model');
const User = require('../models/user.model');
const crypto = require('crypto');
const cashfreeService = require('../services/cashfree.service');
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_example',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'example_secret'
});

exports.createOrder = async (req, res) => {
  try {
    const { items, address, schedule, member } = req.body;
    
    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required'
      });
    }
    
    // Validate address
    if (!address || !address.addressLine1 || !address.city || !address.pincode) {
      return res.status(400).json({
        success: false,
        message: 'Complete address is required'
      });
    }
    
    // Calculate total amount with validation
    let totalAmount = 0;
    for (const item of items) {
      if (!item.price || item.price <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item price'
        });
      }
      totalAmount += item.price * (item.quantity || 1);
    }
    
    // Create order in database
    const order = new Order({
      user: req.user.id,
      items,
      totalAmount,
      discount: 0,
      tax: 0,
      finalAmount: totalAmount,
      address,
      schedule,
      member,
      status: 'pending',
      payment: {
        method: 'razorpay',
        status: 'pending'
      }
    });
    
    await order.save();
    
    // Create Cashfree order
    const orderDataForCf = {
      order_amount: totalAmount,
      order_currency: 'INR',
      order_id: order.orderId,
      customer_details: {
        customer_id: req.user.id.toString(),
        customer_name: req.body.customerName || address.addressLine1 || req.user.name || 'Customer',
        customer_email: req.user.email || 'customer@example.com',
        customer_phone: req.body.customerPhone || address.phoneNumber || req.user.phoneNumber || '9999999999'
      }
    };
    
    const cashfreeOrder = await cashfreeService.createOrder(orderDataForCf);
    
    // Update order with Cashfree order ID
    order.payment.cashfreeOrderId = cashfreeOrder.order_id;
    order.payment.paymentSessionId = cashfreeOrder.payment_session_id;
    order.payment.method = 'cashfree';
    await order.save();
    
    // Generate audit log
    console.log(`Order created: ${order.orderId} for user: ${req.user.id}`);
    
    res.status(200).json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: order._id,
        orderId: order.orderId,
        totalAmount: order.totalAmount,
        finalAmount: order.finalAmount,
        status: order.status
      },
      cashfreeOrder: {
        orderId: cashfreeOrder.order_id,
        paymentSessionId: cashfreeOrder.payment_session_id
      }
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification parameters'
      });
    }
    
    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'example_secret')
      .update(body.toString())
      .digest('hex');
    
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid signature'
      });
    }
    
    // Find order
    const order = await Order.findOne({ 
      'payment.razorpayOrderId': razorpay_order_id,
      user: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized'
      });
    }
    
    // Verify payment with Razorpay API
    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    
    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      return res.status(400).json({
        success: false,
        message: `Payment not completed. Status: ${payment.status}`
      });
    }
    
    // Update order
    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.payment.razorpaySignature = razorpay_signature;
    order.payment.status = 'completed';
    order.status = 'confirmed';
    order.payment.completedAt = new Date();
    
    await order.save();
    
    // TODO: Send confirmation email/SMS
    
    res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed successfully',
      order: {
        id: order._id,
        orderId: order.orderId,
        status: order.status,
        finalAmount: order.finalAmount
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message
    });
  }
};

exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findOne({ 
      orderId,
      user: req.user.id 
    }).select('orderId status payment.finalAmount payment.status payment.razorpayOrderId');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(200).json({
      success: true,
      order: {
        orderId: order.orderId,
        status: order.status,
        paymentStatus: order.payment.status,
        amount: order.payment.finalAmount,
        razorpayOrderId: order.payment.razorpayOrderId
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment status',
      error: error.message
    });
  }
};

exports.getOrderHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = { user: req.user.id };
    if (status) filter.status = status;
    
    const orders = await Order.find(filter)
      .select('orderId status finalAmount items payment.status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Order.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order history',
      error: error.message
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;
    
    const order = await Order.findOne({ 
      orderId,
      user: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in ${order.status} status`
      });
    }
    
    // Update order status
    order.status = 'cancelled';
    order.cancellationReason = reason;
    order.cancelledAt = new Date();
    
    // Initiate refund if payment was completed
    if (order.payment.status === 'completed' && order.payment.razorpayPaymentId) {
      try {
        const refund = await razorpay.payments.refund(order.payment.razorpayPaymentId, {
          amount: Math.round(order.finalAmount * 100),
          speed: 'normal',
          notes: {
            reason: reason || 'Customer requested cancellation',
            orderId: order.orderId
          }
        });
        
        order.payment.refundId = refund.id;
        order.payment.refundStatus = refund.status;
      } catch (refundError) {
        console.error('Refund initiation failed:', refundError);
      }
    }
    
    await order.save();
    
    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      order: {
        orderId: order.orderId,
        status: order.status,
        cancellationReason: order.cancellationReason
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
};

exports.getRefundStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findOne({ 
      orderId,
      user: req.user.id 
    }).select('orderId payment.refundId payment.refundStatus');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (!order.payment.refundId) {
      return res.status(404).json({
        success: false,
        message: 'No refund found for this order'
      });
    }
    
    // Fetch refund details from Razorpay
    const refund = await razorpay.refunds.fetch(order.payment.refundId);
    
    res.status(200).json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status,
        speedRequested: refund.speed_requested,
        speedProcessed: refund.speed_processed,
        createdAt: new Date(refund.created_at * 1000)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching refund status',
      error: error.message
    });
  }
};