// src/controllers/payment.controller.js
const Order = require('../models/order.model');
const User = require('../models/user.model');
const Coupon = require('../models/coupon.model');
const crypto = require('crypto');
const razorpayService = require('../services/razorpay.service');

exports.createOrder = async (req, res) => {
  try {
    const { items, address, schedule, member, couponCode, customerName, customerPhone } = req.body;
    
    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required'
      });
    }
    
    // Validate address if home collection
    if (schedule && schedule.type === 'home') {
      if (!address || !address.addressLine1) {
        return res.status(400).json({
          success: false,
          message: 'Complete address is required'
        });
      }
    }
    
    // Calculate total amount with validation
    let totalAmount = 0;
    for (const item of items) {
      // Sanitize price — strip any currency symbols/commas in case frontend sends formatted string
      const priceNum = Number(String(item.price || 0).replace(/[^0-9.-]+/g, '')) || 0;
      item.price = priceNum; // normalize in-place
      if (!priceNum || priceNum <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for item: ${item.name || item.itemId}`
        });
      }
      totalAmount += priceNum * (item.quantity || 1);
    }

    let discount = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon) {
        let isValid = true;
        if (coupon.validUntil && new Date() > new Date(coupon.validUntil)) isValid = false;
        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) isValid = false;
        if (coupon.minOrderAmount && totalAmount < coupon.minOrderAmount) isValid = false;

        if (isValid) {
          discount = Math.round((totalAmount * coupon.discountPercentage) / 100);
          appliedCoupon = coupon;
        }
      }
    }

    let finalAmount = Math.max(0, totalAmount - discount);
    
    // Generate Order ID
    const orderId = `ORD_${Date.now()}_${req.user.id.substring(req.user.id.length - 4)}`;

    // Create order in database
    const order = new Order({
      orderId,
      user: req.user.id,
      items,
      totalAmount,
      discount,
      tax: 0,
      finalAmount,
      address: address || {},
      schedule,
      member,
      customerInfo: {
        name: customerName || req.user.name || '',
        phone: customerPhone || req.user.phoneNumber || '',
        email: req.user.email || ''
      },
      status: 'pending',
      payment: {
        method: 'razorpay',
        status: 'pending'
      }
    });
    
    await order.save();

    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      await appliedCoupon.save();
    }
    
    let razorpayOrder = null;
    let razorpayError = null;

    try {
      // Create Razorpay order
      const orderDataForRzp = {
        amount: finalAmount,           // razorpayService converts to paise internally
        currency: 'INR',
        receipt: order.orderId,
        notes: {
          customer_name: customerName || req.user.name || 'Customer',
          customer_email: req.user.email || 'customer@example.com',
          customer_phone: customerPhone || req.user.phoneNumber || '9999999999',
          db_order_id: order.orderId
        }
      };

      razorpayOrder = await razorpayService.createOrder(orderDataForRzp);

      // Update order with Razorpay order ID
      order.payment.razorpayOrderId = razorpayOrder.id;
      order.payment.method = 'razorpay';
      await order.save();

    } catch (rzpError) {
      // Log the Razorpay error but don't fail the whole request.
      // The order is saved; payment gateway just couldn't be initiated.
      razorpayError = rzpError.message || 'Payment gateway unavailable';
      console.error('Razorpay API error:', razorpayError);
    }

    // Generate audit log
    console.log(`Order created: ${order.orderId} for user: ${req.user.id}`);

    const responsePayload = {
      success: true,
      message: 'Order created successfully',
      order: {
        id: order._id,
        orderId: order.orderId,
        totalAmount: order.totalAmount,
        finalAmount: order.finalAmount,
        status: order.status
      }
    };

    if (razorpayOrder) {
      responsePayload.razorpayOrder = {
        orderId: razorpayOrder.id,        // rzp order id (e.g. order_XXXX)
        amount: razorpayOrder.amount,     // amount in paise
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID  // send key_id to frontend
      };
    }

    // Surface the Razorpay error to the frontend so it can show it
    if (razorpayError) {
      responsePayload.razorpayError = razorpayError;
    }

    res.status(200).json(responsePayload);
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
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    
    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification parameters'
      });
    }
    
    // Find order by our internal orderId
    const order = await Order.findOne({ 
      orderId,
      user: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized'
      });
    }
    
    // Verify Razorpay payment signature
    const isValid = razorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Payment verification failed.'
      });
    }
    
    // Update order
    order.payment.status = 'completed';
    order.payment.razorpayOrderId = razorpayOrderId;
    order.payment.razorpayPaymentId = razorpayPaymentId;
    order.payment.razorpaySignature = razorpaySignature;
    order.status = 'confirmed';
    order.payment.completedAt = new Date();
    
    await order.save();
    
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
    }).select('orderId status payment.finalAmount payment.status payment.razorpayOrderId payment.razorpayPaymentId');
    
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
        razorpayOrderId: order.payment.razorpayOrderId,
        razorpayPaymentId: order.payment.razorpayPaymentId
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
        const refund = await razorpayService.initiateRefund(
          order.payment.razorpayPaymentId,
          order.finalAmount,
          reason || 'Customer requested cancellation'
        );
        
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
    }).select('orderId payment.razorpayPaymentId payment.refundId payment.refundStatus');
    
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
    const refund = await razorpayService.getRefund(order.payment.razorpayPaymentId, order.payment.refundId);
    
    res.status(200).json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,  // convert paise back to rupees
        status: refund.status,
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