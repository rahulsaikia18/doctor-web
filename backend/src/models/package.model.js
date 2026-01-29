// src/models/package.model.js
const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required']
  },
  description: String,
  category: String,
  tests: [{
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test'
    },
    quantity: {
      type: Number,
      default: 1
    }
  }],
  parameters: [String],
  price: {
    type: Number,
    required: true
  },
  discountedPrice: Number,
  isPopular: {
    type: Boolean,
    default: false
  },
  benefits: [String],
  suitableFor: [String]
}, {
  timestamps: true
});

module.exports = mongoose.model('Package', packageSchema);