// src/routes/user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const upload = require('../utils/fileUpload');

// Profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
// Add this line
router.post('/home-collection', userController.submitHomeCollection);

// Address routes
router.post('/addresses', userController.addAddress);
router.get('/addresses', userController.getAddresses);
router.put('/addresses/:id', userController.updateAddress);
router.delete('/addresses/:id', userController.deleteAddress);

// Member routes
router.post('/members', userController.addMember);
router.get('/members', userController.getMembers);
router.put('/members/:id', userController.updateMember);
router.delete('/members/:id', userController.deleteMember);

// Order routes
router.get('/orders', userController.getOrders);
router.get('/orders/:id', userController.getOrderById);

// Report routes
router.get('/reports', userController.getReports);
router.get('/reports/download/:orderId/:reportId', userController.downloadReport);

// Dashboard
router.get('/dashboard', userController.getDashboardStats);

// Change password (optional)
router.post('/change-password', userController.changePassword);

module.exports = router;