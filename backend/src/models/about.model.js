const mongoose = require('mongoose');

const journeySchema = new mongoose.Schema({
  year: {
    type: String,
    required: [true, 'Year is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  description: String
});

const whyChooseUsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  icon: String
});

const boardOfDirectorsSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required']
  },
  position: {
    type: String,
    required: [true, 'Position is required']
  },
  image: String,
  description: String
});

const aboutSchema = new mongoose.Schema({
  // Hero Section
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  subtitle: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  
  // Mission & Vision
  missionTitle: {
    type: String,
    trim: true,
    default: 'Our Mission'
  },
  missionDescription: String,
  visionTitle: {
    type: String,
    trim: true,
    default: 'Our Vision'
  },
  visionDescription: String,
  
  // Images
  images: [{
    type: String,
    default: []
  }],
  
  // Sections
  journey: {
    type: [journeySchema],
    default: []
  },
  whyChooseUs: {
    type: [whyChooseUsSchema],
    default: []
  },
  boardOfDirectors: {
    type: [boardOfDirectorsSchema],
    default: []
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('About', aboutSchema);