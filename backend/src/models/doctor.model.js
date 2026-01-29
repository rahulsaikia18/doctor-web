// src/models/doctor.model.js
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Doctor name is required']
  },
  image: {
    type: String,
    default: 'default-doctor.jpg'
  },
  specialization: {
    type: String,
    required: true
  },
  experience: {
    type: Number,
    required: true
  },
  languages: [{
    type: String
  }],
  isAvailable: {
    type: Boolean,
    default: true
  },
  consultationFee: {
    type: Number,
    required: true
  },
  state: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'State'
  },
  cities: [{
    type: String
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  isPopular: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Doctor', doctorSchema);