const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  member: {
    fullName: String,
    relation: String,
    age: Number,
    gender: String,
    mobileNumber: String,
    email: String
  },
  address: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    locality: String,
    pincode: String,
    addressType: String
  },
  slot: {
    date: Date,
    time: String
  },
  amount: Number,
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  internalOrderId: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);