// src/routes/payment.routes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

// Create order and initiate payment
router.post('/create-order', paymentController.createOrder);

// Verify payment
router.post('/verify-payment', paymentController.verifyPayment);

// Get payment status
router.get('/status/:orderId', paymentController.getPaymentStatus);

// Get order history
router.get('/history', paymentController.getOrderHistory);

// Cancel order
router.post('/cancel/:orderId', paymentController.cancelOrder);

// Get refund status
router.get('/refund/:orderId', paymentController.getRefundStatus);

module.exports = router;