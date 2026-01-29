const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth');

router.post('/verify-otp', authController.verifyOTP);

router.get(
  '/profile',
  authMiddleware.protect,
  authController.getProfile
);

router.put(
  '/profile',
  authMiddleware.protect,
  authController.updateProfile
);

module.exports = router;
