// src/models/package.model.js
const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  conditions: String,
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
  originalPrice: Number,
  benefits: [String],
  suitableFor: [String],
  image: {
    type: String,
    default: ''
  },
  profiles: {
    type: Number,
    default: 0
  },
  testCount: {
    type: Number,
    default: 0
  },
  parameterCount: {
    type: Number,
    default: 0
  },
  discountPercentage: {
    type: Number,
    default: 0
  },
  organs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organ'
  }]
}, {
  timestamps: true
});

// Calculate discount percentage before saving
packageSchema.pre('save', function(next) {
  if (this.originalPrice && this.price) {
    this.discountPercentage = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  next();
});

module.exports = mongoose.model('Package', packageSchema);