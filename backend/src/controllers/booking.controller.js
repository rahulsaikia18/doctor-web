const Booking = require('../models/booking.model');
const Package = require('../models/package.model');
const User = require('../models/user.model');
const cashfreeService = require('../services/cashfree.service');

// Initiate booking – create pending booking & get Cashfree payment session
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

    // Create Cashfree order
    const orderData = {
      order_amount: amount,
      order_currency: 'INR',
      order_id: `BOOK_${Date.now()}_${userId.slice(-4)}`,
      customer_details: {
        customer_id: userId,
        customer_name: member.fullName,
        customer_email: member.email || user.email || 'customer@example.com',
        customer_phone: member.mobileNumber || user.phoneNumber || '9999999999'
      },
      order_meta: {
        return_url: `${process.env.CORS_ORIGIN || 'http://localhost:5173'}/booking-success?order_id={order_id}`
      }
    };
    const cashfreeOrder = await cashfreeService.createOrder(orderData);

    // Save booking
    const booking = new Booking({
      user: userId,
      package: packageId,
      member: member.toObject(),
      address: address.toObject(),
      slot: { date: new Date(slotDate), time: slotTime },
      amount,
      cashfreeOrderId: cashfreeOrder.order_id,
      paymentSessionId: cashfreeOrder.payment_session_id
    });
    await booking.save();

    res.json({
      success: true,
      order: {
        orderId: cashfreeOrder.order_id,
        paymentSessionId: cashfreeOrder.payment_session_id,
        amount
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Confirm booking after successful payment
exports.confirmBooking = async (req, res) => {
  try {
    const { orderId } = req.body;
    const booking = await Booking.findOne({ cashfreeOrderId: orderId });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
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