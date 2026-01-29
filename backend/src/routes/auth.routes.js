// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/verify-otp', authController.verifyOTP);
router.get('/profile', authController.protect, authController.getProfile);
router.put('/profile', authController.protect, authController.updateProfile);

module.exports = router;