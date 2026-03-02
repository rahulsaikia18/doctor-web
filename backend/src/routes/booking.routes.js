const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware.protect); // all booking routes require login

router.post('/initiate', bookingController.initiateBooking);
router.get('/slots', bookingController.getAvailableSlots);
router.post('/confirm', bookingController.confirmBooking);

module.exports = router;