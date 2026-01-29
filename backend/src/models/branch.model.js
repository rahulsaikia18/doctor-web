// src/models/branch.model.js
const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Branch name is required']
  },
  location: {
    type: String,
    required: true
  },
  address: String,
  city: String,
  state: String,
  pincode: String,
  contactNumber: {
    type: String,
    required: true
  },
  email: String,
  timing: String,
  latitude: Number,
  longitude: Number,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Branch', branchSchema);