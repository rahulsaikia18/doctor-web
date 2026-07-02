const Booking = require('../models/booking.model');
const Package = require('../models/package.model');
const User = require('../models/user.model');
const razorpayService = require('../services/razorpay.service');

// Initiate booking – create pending booking & get Razorpay order
exports.initiateBooking = async (req, res) => {
  try {
    const { packageId, memberId, addressId, slotDate, slotTime } = req.body;
    const userId = req.user.id;

    // Fetch package, user, member, address
    const pkg = await Package.findById(packageId);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });

    const user = await User.findById(userId);
    const member = user.members.id(memberId);
    const address = user.addresses.id(addressId);
    if (!member || !address) return res.status(400).json({ success: false, message: 'Invalid member or address' });

    const amount = pkg.discountedPrice || pkg.price;
    const internalOrderId = `BOOK_${Date.now()}_${userId.slice(-4)}`;

    // Create Razorpay order
    const razorpayOrder = await razorpayService.createOrder({
      amount,
      currency: 'INR',
      receipt: internalOrderId,
      notes: {
        customer_name: member.fullName,
        customer_email: member.email || user.email || 'customer@example.com',
        customer_phone: member.mobileNumber || user.phoneNumber || '9999999999',
        package_id: packageId
      }
    });

    // Save booking
    const booking = new Booking({
      user: userId,
      package: packageId,
      member: member.toObject(),
      address: address.toObject(),
      slot: { date: new Date(slotDate), time: slotTime },
      amount,
      razorpayOrderId: razorpayOrder.id,
      internalOrderId
    });
    await booking.save();

    res.json({
      success: true,
      order: {
        orderId: internalOrderId,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,   // in paise
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        prefill: {
          name: member.fullName,
          email: member.email || user.email || '',
          contact: member.mobileNumber || user.phoneNumber || ''
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Confirm booking after successful payment (signature verified on frontend via Razorpay callback)
exports.confirmBooking = async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    // Verify signature
    if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const isValid = razorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
      if (!isValid) {
        return res.status(400).json({ success: false, message: 'Invalid payment signature' });
      }
    }

    const booking = await Booking.findOne({
      $or: [
        { internalOrderId: orderId },
        { razorpayOrderId: razorpayOrderId }
      ]
    });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
    if (razorpayPaymentId) booking.razorpayPaymentId = razorpayPaymentId;
    await booking.save();

    res.json({ success: true, message: 'Booking confirmed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get available slots (mock implementation)
exports.getAvailableSlots = async (req, res) => {
  const { date } = req.query;
  // In real app, query database for slots already booked
  const slots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];
  res.json({ success: true, slots });
};