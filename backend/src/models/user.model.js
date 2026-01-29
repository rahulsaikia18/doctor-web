// src/models/user.model.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    sparse: true
  },
  fullName: {
    type: String,
    trim: true
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  addresses: [{
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    locality: String,
    pincode: String,
    addressType: {
      type: String,
      enum: ['home', 'work', 'other']
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  }],
  members: [{
    fullName: String,
    relation: {
      type: String,
      enum: ['self', 'spouse', 'child', 'parent', 'other']
    },
    mobileNumber: String,
    email: String,
    gender: String,
    age: Number
  }],
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  firebaseUID: String
}, {
  timestamps: true
});

// Generate JWT Token
userSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { id: this._id, phoneNumber: this.phoneNumber, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model('User', userSchema);