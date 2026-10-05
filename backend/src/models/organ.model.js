const mongoose = require('mongoose');

const organSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Organ name is required'],
    trim: true,
    unique: true
  },
  image: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Organ', organSchema);
