
const User = require('../models/user.model');
const Order = require('../models/order.model');
const mongoose = require('mongoose');
const homeCollectionModel = require('../models/homeCollection.model');
const { parsePagination, pickFields, safeErrorMessage } = require('../utils/queryHelpers');

exports.submitHomeCollection = async (req, res) => {
  try {
    const { name, mobile, city, authorize } = req.body;

    if (!name || !mobile || !city) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile, and city are required'
      });
    }

    const homeCollection = new homeCollectionModel({
      user: req.user.id,
      name: name.trim(),
      phoneNumber: mobile.trim(),
      city: city.trim(),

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

exports.updateProfile = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, gender } = req.body;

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
        gender: user.gender,
        role: user.role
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

exports.updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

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

    const allowedAddressFields = pickFields(updateData, [
      'addressLine1',
      'addressLine2',
      'city',
      'state',
      'locality',
      'pincode',
      'addressType'
    ]);

    if (
      allowedAddressFields.addressType &&
      !['home', 'work', 'other'].includes(allowedAddressFields.addressType)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address type'
      });
    }

    Object.entries(allowedAddressFields).forEach(([key, value]) => {
      user.addresses[addressIndex][key] = typeof value === 'string' ? value.trim() : value;
    });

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

    const activeAddresses = user.addresses.filter(addr => addr.isActive !== false);
    if (activeAddresses.length <= 1) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the only address'
      });
    }

    user.addresses[addressIndex].isActive = false;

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

exports.addMember = async (req, res) => {
  try {
    const { fullName, relation, mobileNumber, email, gender, age } = req.body;

    if (!fullName || !relation || !mobileNumber || !gender || !age) {
      return res.status(400).json({
        success: false,
        message: 'Full name, relation, mobile number, gender, and age are required'
      });
    }

    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number format'
      });
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }
    }

    const validRelations = ['self', 'spouse', 'child', 'parent', 'other'];
    if (!validRelations.includes(relation.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid relation'
      });
    }

    if (!['male', 'female', 'other'].includes(gender.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid gender value'
      });
    }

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

exports.updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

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

    const allowedMemberFields = pickFields(updateData, [
      'fullName',
      'relation',
      'mobileNumber',
      'email',
      'gender',
      'age'
    ]);

    if (
      allowedMemberFields.relation &&
      !['self', 'spouse', 'child', 'parent', 'other'].includes(
        String(allowedMemberFields.relation).toLowerCase()
      )
    ) {
      return res.status(400).json({ success: false, message: 'Invalid relation' });
    }

    if (
      allowedMemberFields.gender &&
      !['male', 'female', 'other'].includes(String(allowedMemberFields.gender).toLowerCase())
    ) {
      return res.status(400).json({ success: false, message: 'Invalid gender value' });
    }

    if (allowedMemberFields.age !== undefined) {
      const ageNum = parseInt(allowedMemberFields.age, 10);
      if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        return res.status(400).json({ success: false, message: 'Invalid age' });
      }
      allowedMemberFields.age = ageNum;
    }

    Object.entries(allowedMemberFields).forEach(([key, value]) => {
      user.members[memberIndex][key] = typeof value === 'string' ? value.trim() : value;
    });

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

exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const { page, limit, skip } = parsePagination(req.query, 10, 50);

    const filter = { user: req.user.id };
    if (status && typeof status === 'string') filter.status = status;

    const orders = await Order.find(filter)
      .select('orderId status totalAmount discount finalAmount items member schedule address payment.status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: safeErrorMessage(error)
    });
  }
};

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

exports.getReports = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 10, 50);

    const ordersWithReports = await Order.find({
      user: req.user.id,
      'reports.0': { $exists: true }
    })
    .select('orderId reports')
    .skip(skip)
    .limit(limit);

    const reports = [];
    ordersWithReports.forEach(order => {
      order.reports.forEach(report => {
        reports.push({
          ...report.toObject(),
          orderId: order.orderId
        });
      });
    });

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

exports.downloadReport = async (req, res) => {
  try {
    const { orderId, reportId } = req.params;
    const path = require('path');
    const fs = require('fs');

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

    if (report.fileUrl && report.fileUrl.startsWith('/uploads/')) {
      const uploadsRoot = path.resolve(__dirname, '../../uploads');
      const relativePath = report.fileUrl.replace(/^\/uploads\//, '');
      const resolvedPath = path.resolve(uploadsRoot, relativePath);

      if (resolvedPath.startsWith(uploadsRoot + path.sep) && fs.existsSync(resolvedPath)) {
        const ext = path.extname(resolvedPath) || '.pdf';
        const safeTitle = (report.title || 'report').replace(/[^a-zA-Z0-9_-]/g, '_');
        return res.download(resolvedPath, `${safeTitle}${ext}`);
      }
    }

    return res.status(404).json({
      success: false,
      message: 'Report file not found on server'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching report',
      error: error.message
    });
  }
};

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
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $project: { reportCount: { $size: "$reports" } } },
        { $group: { _id: null, total: { $sum: "$reportCount" } } }
      ]),
      User.findById(userId).select('members').then(user =>
        user && user.members ? user.members.filter(m => m.isActive !== false).length : 0
      ),
      User.findById(userId).select('addresses').then(user =>
        user && user.addresses ? user.addresses.filter(a => a.isActive !== false).length : 0
      )
    ]);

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

exports.changePassword = async (req, res) => {
  return res.status(400).json({
    success: false,
    message: 'Password-based authentication is not enabled; this account uses OTP sign-in.'
  });
};