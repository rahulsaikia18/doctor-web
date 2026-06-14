const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Test title is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountedPrice: {
    type: Number,
    default: null,
    min: [0, 'Discounted price cannot be negative']
  },
  preparationTime: {
    type: Number,
    default: 24,
    min: [0, 'Preparation time cannot be negative']
  },
  inclusions: {
    type: String,
    default: ''
  },
  exclusions: {
    type: String,
    default: ''
  },
  instructions: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    default: ''
  },
  sampleType: {
    type: String,
    default: ''
  },
  reportTime: {
    type: String,
    default: ''
  },
  numberOfParameters: {
    type: Number,
    default: 0
  },
  parameters: [{
    name: String,
    normalRange: String,
    unit: String,
    method: String
  }],
  metaTitle: {
    type: String
  },
  metaDescription: {
    type: String
  },
  metaKeywords: [{
    type: String
  }],
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  preparationInstructions: {
    type: String
  },
  organs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organ'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
testSchema.virtual('discountPercentage').get(function() {
  if (this.discountedPrice && this.price && this.discountedPrice < this.price) {
    return Math.round(((this.price - this.discountedPrice) / this.price) * 100);
  }
  return 0;
});

// Generate slug before saving
testSchema.pre('save', function(next) {
  if (this.title && (!this.slug || this.isModified('title'))) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-');
  }
  next();
});

// Index for better query performance
testSchema.index({ title: 'text', description: 'text', category: 'text' });
testSchema.index({ category: 1 });
testSchema.index({ isActive: 1 });
testSchema.index({ isPopular: 1 });
testSchema.index({ price: 1 });
testSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Test', testSchema);