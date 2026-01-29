// src/models/about.model.js
const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  subtitle: String,
  description: String,
  missionTitle: String,
  missionDescription: String,
  visionTitle: String,
  visionDescription: String,
  images: [String],
  journey: [{
    year: String,
    title: String,
    description: String
  }],
  whyChooseUs: [{
    title: String,
    description: String,
    icon: String
  }],
  boardOfDirectors: [{
    name: String,
    position: String,
    image: String,
    description: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('About', aboutSchema);