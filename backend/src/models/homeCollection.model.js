// src/models/homeCollection.model.js
const mongoose = require('mongoose');

const homeCollectionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  email: String,
  city: {
    type: String,
    required: true
  },
  address: String,
  preferredDate: Date,
  preferredTime: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'collected', 'cancelled'],
    default: 'pending'
  },
  otp: String,
  otpExpires: Date,
  isVerified: {
    type: Boolean,
    default: false
  },
  notes: String,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('HomeCollection', homeCollectionSchema);