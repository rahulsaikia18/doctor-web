// src/models/legal.model.js
const mongoose = require('mongoose');

const legalSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['privacy_policy', 'terms_conditions', 'disclaimer', 'refund_policy'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  subtitle: String,
  content: {
    type: String,
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  version: {
    type: String,
    default: '1.0'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Legal', legalSchema);