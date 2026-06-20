// src/controllers/payment.controller.js
const Order = require('../models/order.model');
const User = require('../models/user.model');
const Coupon = require('../models/coupon.model');
const crypto = require('crypto');
const cashfreeService = require('../services/cashfree.service');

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
    
    let cashfreeOrder = null;
    let cashfreeError = null;

    try {
      // Create Cashfree order
      const orderDataForCf = {
        order_amount: finalAmount,
        order_currency: 'INR',
        order_id: order.orderId,
        customer_details: {
          customer_id: req.user.id.toString(),
          customer_name: req.body.customerName || address?.addressLine1 || req.user.name || 'Customer',
          customer_email: req.user.email || 'customer@example.com',
          customer_phone: req.body.customerPhone || address?.phoneNumber || req.user.phoneNumber || '9999999999'
        },
        order_meta: {
          return_url: `${process.env.CORS_ORIGIN || 'http://localhost:5173'}/payment-success?order_id=${order.orderId}`
        }
      };

      cashfreeOrder = await cashfreeService.createOrder(orderDataForCf);

      // Update order with Cashfree order ID
      order.payment.cashfreeOrderId = cashfreeOrder.order_id;
      order.payment.paymentSessionId = cashfreeOrder.payment_session_id;
      order.payment.method = 'cashfree';
      await order.save();

    } catch (cfError) {
      // Log the Cashfree error but don't fail the whole request.
      // The order is saved; payment gateway just couldn't be initiated.
      cashfreeError = cfError.message || 'Payment gateway unavailable';
      console.error('Cashfree API error:', cashfreeError);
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

    if (cashfreeOrder) {
      responsePayload.cashfreeOrder = {
        orderId: cashfreeOrder.order_id,
        paymentSessionId: cashfreeOrder.payment_session_id
      };
    }

    // Surface the cashfree error to the frontend so it can show it
    if (cashfreeError) {
      responsePayload.cashfreeError = cashfreeError;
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
    const { orderId } = req.body;
    
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification parameters'
      });
    }
    
    // Find order
    const order = await Order.findOne({ 
      'payment.cashfreeOrderId': orderId,
      user: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized'
      });
    }
    
    // Verify payment with Cashfree API
    const cfOrder = await cashfreeService.getOrder(orderId);
    
    if (cfOrder.order_status !== 'PAID') {
      return res.status(400).json({
        success: false,
        message: `Payment not completed. Status: ${cfOrder.order_status}`
      });
    }
    
    // Update order
    order.payment.status = 'completed';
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
    }).select('orderId status payment.finalAmount payment.status payment.cashfreeOrderId');
    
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
        cashfreeOrderId: order.payment.cashfreeOrderId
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
    if (order.payment.status === 'completed' && order.payment.cashfreeOrderId) {
      try {
        const refund = await cashfreeService.initiateRefund(order.payment.cashfreeOrderId, {
          refund_amount: order.finalAmount,
          refund_id: `REF_${Date.now()}`,
          refund_note: reason || 'Customer requested cancellation'
        });
        
        order.payment.refundId = refund.refund_id || refund.cf_refund_id;
        order.payment.refundStatus = refund.refund_status;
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
    }).select('orderId payment.cashfreeOrderId payment.refundId payment.refundStatus');
    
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
    
    // Fetch refund details from Cashfree
    const refund = await cashfreeService.getRefund(order.payment.cashfreeOrderId, order.payment.refundId);
    
    res.status(200).json({
      success: true,
      refund: {
        id: refund.cf_refund_id,
        amount: refund.refund_amount,
        status: refund.refund_status,
        speedRequested: refund.refund_speed,
        speedProcessed: refund.refund_speed,
        createdAt: refund.created_at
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