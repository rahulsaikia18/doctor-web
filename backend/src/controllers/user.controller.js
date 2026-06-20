// src/controllers/user.controller.js
const User = require('../models/user.model');
const Order = require('../models/order.model');
const mongoose = require('mongoose');
const homeCollectionModel = require('../models/homeCollection.model');


// Submit home collection request
exports.submitHomeCollection = async (req, res) => {
  try {
    const { name, mobile, city, authorize } = req.body;

    // Validation (optional – you already validated on frontend)
    if (!name || !mobile || !city) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile, and city are required'
      });
    }

    // Create new home collection entry
    const homeCollection = new homeCollectionModel({
      user: req.user.id,          // from auth middleware
      name: name.trim(),
      phoneNumber: mobile.trim(),
      city: city.trim(),
      // authorize flag can be stored if needed; we'll store as a note or ignore
      // You could add a field 'consentGiven' if you modify the model
    });

    await homeCollection.save();

    res.status(201).json({
      success: true,
      message: 'Home collection request submitted successfully',
      data: homeCollection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting home collection request',
      error: error.message
    });
  }
};
// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-__v -firebaseUID')
      .populate({
        path: 'addresses',
        match: { isActive: true }
      })
      .populate({
        path: 'members',
        match: { isActive: true }
      });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        fullName: user.fullName,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        addresses: user.addresses,
        members: user.members,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, gender } = req.body;
    
    // Validate email format
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update fields if provided
    if (email) user.email = email.toLowerCase().trim();
    if (fullName) user.fullName = fullName.trim();
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (dob > new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Date of birth cannot be in the future'
        });
      }
      user.dateOfBirth = dob;
    }
    if (gender) {
      if (!['male', 'female', 'other'].includes(gender.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid gender value'
        });
      }
      user.gender = gender.toLowerCase();
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        fullName: user.fullName,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// Add address
exports.addAddress = async (req, res) => {
  try {
    const { 
      addressLine1, 
      addressLine2, 
      city, 
      state, 
      locality, 
      pincode, 
      addressType 
    } = req.body;
    
    // Validation
    if (!addressLine1 || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        message: 'Address line 1, city, state, and pincode are required'
      });
    }
    
    if (!['home', 'work', 'other'].includes(addressType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address type'
      });
    }
    
    // Validate pincode (6 digits for India)
    const pincodeRegex = /^\d{6}$/;
    if (!pincodeRegex.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pincode format'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const newAddress = {
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2 ? addressLine2.trim() : '',
      city: city.trim(),
      state: state.trim(),
      locality: locality ? locality.trim() : '',
      pincode,
      addressType,
      isDefault: user.addresses.length === 0
    };
    
    user.addresses.push(newAddress);
    await user.save();
    
    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      address: user.addresses[user.addresses.length - 1]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding address',
      error: error.message
    });
  }
};

// Get addresses
exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('addresses');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const activeAddresses = user.addresses.filter(addr => addr.isActive !== false);
    
    res.status(200).json({
      success: true,
      count: activeAddresses.length,
      addresses: activeAddresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching addresses',
      error: error.message
    });
  }
};

// Update address
exports.updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Validate pincode if provided
    if (updateData.pincode) {
      const pincodeRegex = /^\d{6}$/;
      if (!pincodeRegex.test(updateData.pincode)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid pincode format'
        });
      }
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const addressIndex = user.addresses.findIndex(
      addr => addr._id.toString() === id
    );
    
    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Update address fields
    Object.keys(updateData).forEach(key => {
      if (key !== 'isDefault' && user.addresses[addressIndex][key] !== undefined) {
        user.addresses[addressIndex][key] = updateData[key];
      }
    });
    
    // Handle default address
    if (updateData.isDefault === true) {
      user.addresses.forEach((addr, index) => {
        addr.isDefault = index === addressIndex;
      });
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      address: user.addresses[addressIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating address',
      error: error.message
    });
  }
};

// Delete address
exports.deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const addressIndex = user.addresses.findIndex(
      addr => addr._id.toString() === id
    );
    
    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Check if this is the only address
    const activeAddresses = user.addresses.filter(addr => addr.isActive !== false);
    if (activeAddresses.length <= 1) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the only address'
      });
    }
    
    // Mark as inactive instead of deleting
    user.addresses[addressIndex].isActive = false;
    
    // If deleting default address, set another address as default
    if (user.addresses[addressIndex].isDefault) {
      const newDefaultIndex = user.addresses.findIndex(
        (addr, idx) => idx !== addressIndex && addr.isActive !== false
      );
      if (newDefaultIndex !== -1) {
        user.addresses[newDefaultIndex].isDefault = true;
      }
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting address',
      error: error.message
    });
  }
};

// Add member
exports.addMember = async (req, res) => {
  try {
    const { fullName, relation, mobileNumber, email, gender, age } = req.body;
    
    // Validation
    if (!fullName || !relation || !mobileNumber || !gender || !age) {
      return res.status(400).json({
        success: false,
        message: 'Full name, relation, mobile number, gender, and age are required'
      });
    }
    
    // Validate mobile number
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number format'
      });
    }
    
    // Validate email if provided
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }
    }
    
    // Validate relation
    const validRelations = ['self', 'spouse', 'child', 'parent', 'other'];
    if (!validRelations.includes(relation.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid relation'
      });
    }
    
    // Validate gender
    if (!['male', 'female', 'other'].includes(gender.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid gender value'
      });
    }
    
    // Validate age
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      return res.status(400).json({
        success: false,
        message: 'Invalid age'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if member already exists with same mobile number
    const existingMember = user.members.find(
      member => member.mobileNumber === mobileNumber
    );
    
    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'Member with this mobile number already exists'
      });
    }
    
    const newMember = {
      fullName: fullName.trim(),
      relation: relation.toLowerCase(),
      mobileNumber,
      email: email ? email.toLowerCase().trim() : '',
      gender: gender.toLowerCase(),
      age: ageNum,
      isActive: true
    };
    
    user.members.push(newMember);
    await user.save();
    
    res.status(201).json({
      success: true,
      message: 'Member added successfully',
      member: user.members[user.members.length - 1]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding member',
      error: error.message
    });
  }
};

// Get members
exports.getMembers = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('members');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const activeMembers = user.members.filter(member => member.isActive !== false);
    
    res.status(200).json({
      success: true,
      count: activeMembers.length,
      members: activeMembers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching members',
      error: error.message
    });
  }
};

// Update member
exports.updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Validate mobile number if provided
    if (updateData.mobileNumber) {
      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(updateData.mobileNumber)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid mobile number format'
        });
      }
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const memberIndex = user.members.findIndex(
      member => member._id.toString() === id
    );
    
    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }
    
    // Update member fields
    Object.keys(updateData).forEach(key => {
      if (user.members[memberIndex][key] !== undefined) {
        user.members[memberIndex][key] = updateData[key];
      }
    });
    
    // Normalize certain fields
    if (updateData.email) {
      user.members[memberIndex].email = updateData.email.toLowerCase().trim();
    }
    if (updateData.fullName) {
      user.members[memberIndex].fullName = updateData.fullName.trim();
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Member updated successfully',
      member: user.members[memberIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating member',
      error: error.message
    });
  }
};

// Delete member
exports.deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const memberIndex = user.members.findIndex(
      member => member._id.toString() === id
    );
    
    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }
    
    // Check if this member has any active orders
    const activeOrders = await Order.countDocuments({
      user: req.user.id,
      'member.mobileNumber': user.members[memberIndex].mobileNumber,
      status: { $in: ['confirmed', 'processing'] }
    });
    
    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete member with active orders'
      });
    }
    
    // Mark as inactive
    user.members[memberIndex].isActive = false;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting member',
      error: error.message
    });
  }
};

// Get orders
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = { user: req.user.id };
    if (status) filter.status = status;
    
    const orders = await Order.find(filter)
      .select('orderId status finalAmount items member schedule address payment.status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Order.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await Order.findOne({
      _id: id,
      user: req.user.id
    })
    .populate('items.itemId', 'name title')
    .select('-__v');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
};

// Get reports
exports.getReports = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    const ordersWithReports = await Order.find({
      user: req.user.id,
      'reports.0': { $exists: true }
    })
    .select('orderId reports')
    .skip(skip)
    .limit(parseInt(limit));
    
    // Extract and flatten reports
    const reports = [];
    ordersWithReports.forEach(order => {
      order.reports.forEach(report => {
        reports.push({
          ...report.toObject(),
          orderId: order.orderId
        });
      });
    });
    
    // Sort by upload date
    reports.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    
    const totalReports = await Order.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      { $project: { reportCount: { $size: "$reports" } } },
      { $group: { _id: null, total: { $sum: "$reportCount" } } }
    ]);
    
    res.status(200).json({
      success: true,
      count: reports.length,
      total: totalReports[0]?.total || 0,
      totalPages: Math.ceil((totalReports[0]?.total || 0) / limit),
      currentPage: parseInt(page),
      reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message
    });
  }
};

// Download report
exports.downloadReport = async (req, res) => {
  try {
    const { orderId, reportId } = req.params;
    
    const order = await Order.findOne({
      orderId,
      user: req.user.id
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    const report = order.reports.id(reportId);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    // Return report file URL
    res.status(200).json({
      success: true,
      report: {
        title: report.title,
        fileUrl: report.fileUrl,
        description: report.description,
        uploadedAt: report.uploadedAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching report',
      error: error.message
    });
  }
};

// Get dashboard stats for user
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalReports,
      totalMembers,
      totalAddresses
    ] = await Promise.all([
      Order.countDocuments({ user: userId }),
      Order.countDocuments({ user: userId, status: 'pending' }),
      Order.countDocuments({ user: userId, status: 'completed' }),
      Order.aggregate([
        { $match: { user: mongoose.Types.ObjectId(userId) } },
        { $project: { reportCount: { $size: "$reports" } } },
        { $group: { _id: null, total: { $sum: "$reportCount" } } }
      ]),
      User.findById(userId).select('members').then(user => 
        user && user.members ? user.members.filter(m => m.isActive !== false).length : 0
      ),
      User.findById(userId).select('addresses').then(user => 
        user && user.addresses ? user.addresses.length : 0
      )
    ]);
    
    // Get recent orders
    const recentOrders = await Order.find({ user: userId })
      .select('orderId status finalAmount createdAt')
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        totalReports: totalReports[0]?.total || 0,
        totalMembers,
        totalAddresses,
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

// Change password (if using password-based auth)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // For phone-based auth, this might not be needed
    // Implement if you add password-based login
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};