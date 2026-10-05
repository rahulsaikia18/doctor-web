const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  experience: {
    type: String,
    required: [true, 'Experience is required'],
    trim: true
  },
  postedOn: {
    type: Date,
    default: Date.now
  },
  vacancies: {
    type: Number,
    required: [true, 'Number of vacancies is required'],
    min: [1, 'Vacancies must be at least 1']
  },
  employmentType: {
    type: String,
    required: [true, 'Employment type is required'],
    trim: true
  },
  jobDescription: {
    type: [String],
    required: [true, 'Job description is required']
  },
  jobResponsibilities: {
    type: [String],
    required: [true, 'Job responsibilities are required']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
