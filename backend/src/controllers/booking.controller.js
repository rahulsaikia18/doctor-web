const Booking = require('../models/booking.model');
const Package = require('../models/package.model');
const User = require('../models/user.model');
const razorpayService = require('../services/razorpay.service');

exports.initiateBooking = async (req, res) => {
  try {
    const { packageId, memberId, addressId, slotDate, slotTime } = req.body;
    const userId = req.user.id;

    const pkg = await Package.findById(packageId);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const member = user.members.id(memberId);
    const address = user.addresses.id(addressId);
    if (!member || !address) return res.status(400).json({ success: false, message: 'Invalid member or address' });

    const amount = pkg.discountedPrice || pkg.price;
    const internalOrderId = `BOOK_${Date.now()}_${userId.slice(-4)}`;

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
        amount: razorpayOrder.amount,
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

exports.confirmBooking = async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification parameters' });
    }

    const isValid = razorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const query = {
      user: req.user.id,
      razorpayOrderId,
    };
    if (orderId) {
      query.internalOrderId = orderId;
    }

    const booking = await Booking.findOne(query);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.paymentStatus === 'completed') {
      return res.status(400).json({ success: false, message: 'Booking payment already confirmed' });
    }

    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
    booking.razorpayPaymentId = razorpayPaymentId;
    await booking.save();

    res.json({ success: true, message: 'Booking confirmed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAvailableSlots = async (req, res) => {
  const { date } = req.query;

  const slots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];
  res.json({ success: true, slots });
};