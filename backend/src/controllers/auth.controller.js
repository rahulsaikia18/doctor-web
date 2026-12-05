
const User = require('../models/user.model');
const FirebaseService = require('../services/firebase.service');
const { safeErrorMessage } = require('../utils/queryHelpers');

exports.verifyOTP = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'ID token is required'
      });
    }

    const verification = await FirebaseService.verifyOTP(idToken);

    if (!verification.success) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    let user = await User.findOne({ phoneNumber: verification.phoneNumber });

    if (!user) {

      user = await User.create({
        phoneNumber: verification.phoneNumber,
        firebaseUID: verification.uid,
        lastLogin: new Date()
      });
    } else {

      user.lastLogin = new Date();
      await user.save();
    }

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
      error: safeErrorMessage(error)
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-__v -firebaseUID')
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
      error: safeErrorMessage(error)
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, gender } = req.body;

    const user = await User.findById(req.user.id).select('-__v -firebaseUID');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(String(email))) {
        return res.status(400).json({ success: false, message: 'Invalid email format' });
      }
      user.email = String(email).toLowerCase().trim();
    }
    if (fullName !== undefined) user.fullName = String(fullName).trim().slice(0, 100);
    if (dateOfBirth !== undefined) {
      const dob = new Date(dateOfBirth);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({ success: false, message: 'Invalid date of birth' });
      }
      user.dateOfBirth = dob;
    }
    if (gender !== undefined) {
      const normalizedGender = String(gender).toLowerCase();
      if (!['male', 'female', 'other'].includes(normalizedGender)) {
        return res.status(400).json({ success: false, message: 'Invalid gender value' });
      }
      user.gender = normalizedGender;
    }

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
      error: safeErrorMessage(error)
    });
  }
};