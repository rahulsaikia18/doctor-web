// src/models/prescription.model.js
const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String,
    required: true
  },
  email: String,
  phoneNumber: {
    type: String,
    required: true
  },
  city: String,
  prescriptionFile: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['new', 'pending', 'processing', 'reviewed', 'approved', 'rejected', 'viewed', 'contacted', 'processed'],
    default: 'new'
  },
  notes: String,
  viewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  viewedAt: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Prescription', prescriptionSchema);