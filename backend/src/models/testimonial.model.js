const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5,
    default: 5
  },
  comment: {
    type: String,
    required: [true, 'Comment is required'],
    trim: true
  },
  designation: {
    type: String,
    trim: true,
    default: 'Customer'
  },
  image: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  verified: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create index for better performance
testimonialSchema.index({ isActive: 1, rating: -1, createdAt: -1 });
testimonialSchema.index({ name: 'text', comment: 'text', designation: 'text' });

module.exports = mongoose.model('Testimonial', testimonialSchema);