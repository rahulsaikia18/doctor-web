// src/models/state.model.js
const mongoose = require('mongoose');

const stateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'State name is required'],
    unique: true,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  cities: [{
    name: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('State', stateSchema);