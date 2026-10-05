const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema({
  legalName: {
    type: String,
    required: [true, 'Legal name is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address']
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job reference is required']
  },
  jobProfile: {
    type: String,
    required: [true, 'Job profile is required'],
    trim: true
  },
  totalExperience: {
    type: Number,
    required: [true, 'Total experience is required']
  },
  currentOrganization: {
    type: String,
    trim: true
  },
  currentDesignation: {
    type: String,
    trim: true
  },
  noticePeriod: {
    type: Number,
  },
  address: {
    type: String,
    trim: true
  },
  cvUrl: {
    type: String,
  }
}, {
  timestamps: true
});

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

module.exports = JobApplication;
