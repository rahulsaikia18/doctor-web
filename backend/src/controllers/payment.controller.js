
const Order = require('../models/order.model');
const User = require('../models/user.model');
const Coupon = require('../models/coupon.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Doctor = require('../models/doctor.model');
const mongoose = require('mongoose');
const crypto = require('crypto');
const razorpayService = require('../services/razorpay.service');
const { parsePagination, safeErrorMessage } = require('../utils/queryHelpers');

exports.createOrder = async (req, res) => {
  try {
    const { items, address, schedule, member, couponCode, customerName, customerPhone } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required'
      });
    }

    if (schedule && schedule.type === 'home') {
      if (!address || !address.addressLine1) {
        return res.status(400).json({
          success: false,
          message: 'Complete address is required'
        });
      }
    }

    let totalAmount = 0;
    const verifiedItems = [];

    for (const item of items) {
      if (!item || !item.itemId || !mongoose.Types.ObjectId.isValid(item.itemId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item identifier'
        });
      }

      const quantity = Number.isInteger(Number(item.quantity)) && Number(item.quantity) >= 1
        ? Math.min(Number(item.quantity), 50)
        : 1;

      const itemType = String(item.itemType || '').toLowerCase();
      let authoritativePrice = 0;
      let authoritativeName = '';

      if (itemType === 'test') {
        const testDoc = await Test.findOne({ _id: item.itemId, isActive: true }).lean();
        if (!testDoc) {
          return res.status(404).json({ success: false, message: 'Test not found or inactive' });
        }
        authoritativePrice =
          testDoc.discountedPrice && testDoc.discountedPrice > 0 && testDoc.discountedPrice < testDoc.price
            ? testDoc.discountedPrice
            : testDoc.price;
        authoritativeName = testDoc.title;
      } else if (itemType === 'package') {
        const pkgDoc = await Package.findOne({ _id: item.itemId, isActive: true }).lean();
        if (!pkgDoc) {
          return res.status(404).json({ success: false, message: 'Package not found or inactive' });
        }
        authoritativePrice = pkgDoc.price;
        authoritativeName = pkgDoc.name;
      } else if (itemType === 'doctor' || itemType === 'consultation') {
        const doc = await Doctor.findOne({ _id: item.itemId, isAvailable: true }).lean();
        if (!doc) {
          return res.status(404).json({ success: false, message: 'Doctor not found or unavailable' });
        }
        authoritativePrice = doc.consultationFee || 0;
        authoritativeName = doc.name;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid item type'
        });
      }

      if (!authoritativePrice || authoritativePrice <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price configured for item: ${authoritativeName}`
        });
      }

      verifiedItems.push({
        itemType,
        itemId: item.itemId,
        name: authoritativeName,
        price: authoritativePrice,
        quantity
      });

      totalAmount += authoritativePrice * quantity;
    }

    let discount = 0;
    let appliedCoupon = null;

    if (couponCode && typeof couponCode === 'string') {
      const normalizedCode = couponCode.trim().toUpperCase();
      const coupon = await Coupon.findOne({ code: normalizedCode, isActive: true });
      if (coupon) {
        let isValid = true;
        if (coupon.validUntil && new Date() > new Date(coupon.validUntil)) isValid = false;
        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) isValid = false;
        if (coupon.minOrderAmount && totalAmount < coupon.minOrderAmount) isValid = false;

        if (isValid) {
          const updatedCoupon = await Coupon.findOneAndUpdate(
            {
              _id: coupon._id,
              isActive: true,
              $or: [
                { maxUses: { $exists: false } },
                { maxUses: null },
                { $expr: { $lt: ['$usedCount', '$maxUses'] } }
              ]
            },
            { $inc: { usedCount: 1 } },
            { new: true }
          );
          if (updatedCoupon) {
            discount = Math.round((totalAmount * updatedCoupon.discountPercentage) / 100);
            appliedCoupon = updatedCoupon;
          }
        }
      }
    }

    let finalAmount = Math.max(0, totalAmount - discount);

    const orderId = `ORD_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    const order = new Order({
      orderId,
      user: req.user.id,
      items: verifiedItems,
      totalAmount,
      discount,
      tax: 0,
      finalAmount,
      address: address || {},
      schedule,
      member,
      customerInfo: {
        name: customerName || req.user.fullName || '',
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

    let razorpayOrder = null;
    let razorpayError = null;

    try {

      const orderDataForRzp = {
        amount: finalAmount,
        currency: 'INR',
        receipt: order.orderId,
        notes: {
          customer_name: customerName || req.user.fullName || 'Customer',
          customer_email: req.user.email || 'customer@example.com',
          customer_phone: customerPhone || req.user.phoneNumber || '9999999999',
          db_order_id: order.orderId
        }
      };

      razorpayOrder = await razorpayService.createOrder(orderDataForRzp);

      order.payment.razorpayOrderId = razorpayOrder.id;
      order.payment.method = 'razorpay';
      await order.save();

    } catch (rzpError) {

      razorpayError = rzpError.message || 'Payment gateway unavailable';
      console.error('Razorpay API error:', razorpayError);
    }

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
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      };
    }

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

    const order = await Order.findOne({
      orderId,
      user: req.user.id,
      'payment.razorpayOrderId': razorpayOrderId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized'
      });
    }

    if (order.payment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment already verified for this order'
      });
    }

    const isValid = razorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Payment verification failed.'
      });
    }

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
    }).select('orderId status finalAmount payment.status payment.razorpayOrderId payment.razorpayPaymentId');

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
        amount: order.finalAmount,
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
    const { status } = req.query;
    const { page, limit, skip } = parsePagination(req.query, 10, 50);

    const filter = { user: req.user.id };
    if (status && typeof status === 'string') filter.status = status;

    const orders = await Order.find(filter)
      .select('orderId status finalAmount items payment.status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order history',
      error: safeErrorMessage(error)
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

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in ${order.status} status`
      });
    }

    order.status = 'cancelled';
    order.cancellationReason = reason;
    order.cancelledAt = new Date();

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

    const refund = await razorpayService.getRefund(order.payment.razorpayPaymentId, order.payment.refundId);

    res.status(200).json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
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