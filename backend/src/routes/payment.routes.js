
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

router.post('/create-order', paymentController.createOrder);

router.post('/verify-payment', paymentController.verifyPayment);

router.get('/status/:orderId', paymentController.getPaymentStatus);

router.get('/history', paymentController.getOrderHistory);

router.post('/cancel/:orderId', paymentController.cancelOrder);

router.get('/refund/:orderId', paymentController.getRefundStatus);

module.exports = router;