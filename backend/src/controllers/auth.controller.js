// src/controllers/auth.controller.js
const User = require('../models/user.model');
const FirebaseService = require('../services/firebase.service');

exports.verifyOTP = async (req, res) => {
  try {
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: 'ID token is required'
      });
    }
    
    const verification = await FirebaseService.verifyOTP(idToken);
    
    if (!verification.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
        error: verification.error
      });
    }
    
    // Check if user exists
    let user = await User.findOne({ phoneNumber: verification.phoneNumber });
    
    if (!user) {
      // Create new user
      user = await User.create({
        phoneNumber: verification.phoneNumber,
        firebaseUID: verification.uid,
        lastLogin: new Date()
      });
    } else {
      // Update last login
      user.lastLogin = new Date();
      await user.save();
    }
    
    // Generate JWT token
    const token = user.generateAuthToken();
    
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-__v')
      .populate('addresses')
      .populate('members');
    
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, gender } = req.body;
    
    const user = await User.findById(req.user.id);
    
    if (email) user.email = email;
    if (fullName) user.fullName = fullName;
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    if (gender) user.gender = gender;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};