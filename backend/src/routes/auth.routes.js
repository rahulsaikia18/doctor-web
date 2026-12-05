const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth');
const security = require('../middleware/security');

router.post('/verify-otp', security.bruteForceProtection, authController.verifyOTP);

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
