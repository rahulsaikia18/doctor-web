
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const upload = require('../utils/fileUpload');

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

router.post('/home-collection', userController.submitHomeCollection);

router.post('/addresses', userController.addAddress);
router.get('/addresses', userController.getAddresses);
router.put('/addresses/:id', userController.updateAddress);
router.delete('/addresses/:id', userController.deleteAddress);

router.post('/members', userController.addMember);
router.get('/members', userController.getMembers);
router.put('/members/:id', userController.updateMember);
router.delete('/members/:id', userController.deleteMember);

router.get('/orders', userController.getOrders);
router.get('/orders/:id', userController.getOrderById);

router.get('/reports', userController.getReports);
router.get('/reports/download/:orderId/:reportId', userController.downloadReport);

router.get('/dashboard', userController.getDashboardStats);

router.post('/change-password', userController.changePassword);

module.exports = router;