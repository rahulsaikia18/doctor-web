// src/models/test.model.js
const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Test title is required']
  },
  category: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: String,
  parameters: [{
    name: String,
    normalRange: String,
    unit: String
  }],
  numberOfParameters: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    required: true
  },
  discountedPrice: Number,
  isPopular: {
    type: Boolean,
    default: false
  },
  preparationInstructions: String,
  reportTime: String,
  sampleType: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Test', testSchema);