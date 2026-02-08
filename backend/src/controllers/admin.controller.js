// src/controllers/admin.controller.js
const State = require('../models/state.model');
const Doctor = require('../models/doctor.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Prescription = require('../models/prescription.model');
const Order = require('../models/order.model');
const User = require('../models/user.model');
const TimeSlot = require('../models/timeslot.model');
const path = require('path');
const fs = require('fs');


// ==================== USER MANAGEMENT ====================
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = {};
    
    // Filter by role
    if (role && ['user', 'admin'].includes(role)) {
      filter.role = role;
    }
    
    // Filter by status
    if (status !== undefined) {
      filter.isActive = status === 'true';
    }
    
    // Search functionality
    if (search) {
      filter.$or = [
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(filter)
      .select('-password -firebaseUID -__v')
      .populate('addresses')
      .populate('members')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get user stats
    const totalUsers = await User.countDocuments(filter);
    const totalAdmins = await User.countDocuments({ ...filter, role: 'admin' });
    const totalActive = await User.countDocuments({ ...filter, isActive: true });
    const totalInactive = await User.countDocuments({ ...filter, isActive: false });
    
    // Get user registration trends (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const registrationTrends = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.status(200).json({
      success: true,
      count: users.length,
      total: totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: parseInt(page),
      stats: {
        totalUsers,
        totalAdmins,
        totalActive,
        totalInactive,
        registrationTrends
      },
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id)
      .select('-password -firebaseUID -__v')
      .populate('addresses')
      .populate('members');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get user's orders
    const userOrders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);
    
    // Get user's prescriptions
    const userPrescriptions = await Prescription.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        orders: userOrders,
        prescriptions: userPrescriptions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Prevent role changes for non-super admins
    if (updateData.role && req.user.role !== 'admin' ) {
      return res.status(403).json({
        success: false,
        message: 'Only super admins can change user roles'
      });
    }
    
    // Validate email if provided
    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }
      
      // Check if email already exists for another user
      const existingUser = await User.findOne({ 
        email: updateData.email,
        _id: { $ne: id }
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }
    
    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -firebaseUID -__v');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Prevent deleting own account
    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }
    
    // Check if user has active orders
    const activeOrders = await Order.countDocuments({
      user: id,
      status: { $in: ['pending', 'confirmed', 'processing'] }
    });
    
    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete user with active orders'
      });
    }
    
    // Soft delete - mark as inactive
    user.isActive = false;
    user.deactivatedAt = new Date();
    user.deactivatedBy = req.user.id;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

exports.activateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    user.isActive = true;
    user.deactivatedAt = undefined;
    user.deactivatedBy = undefined;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'User activated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error activating user',
      error: error.message
    });
  }
};

// ==================== USER STATISTICS ====================
exports.getUserStatistics = async (req, res) => {
  try {
    // Total users by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyStats = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 },
          admins: {
            $sum: { $cond: [{ $eq: ["$role", "admin"] }, 1, 0] }
          }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);
    
    // Users by city (top 10)
    const cityStats = await User.aggregate([
      { $unwind: "$addresses" },
      {
        $group: {
          _id: "$addresses.city",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // User activity (last login in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: thirtyDaysAgo }
    });
    
    const inactiveUsers = await User.countDocuments({
      lastLogin: { $lt: thirtyDaysAgo }
    });
    
    res.status(200).json({
      success: true,
      statistics: {
        monthlyStats,
        cityStats,
        activeUsers,
        inactiveUsers
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user statistics',
      error: error.message
    });
  }
};

// ==================== STATE MANAGEMENT ====================
exports.addState = async (req, res) => {
  try {
    const { name, cities } = req.body;
    
    const state = new State({
      name,
      cities: cities ? cities.map(city => ({ name: city, isActive: true })) : [],
      addedBy: req.user.id
    });
    
    await state.save();
    
    res.status(201).json({
      success: true,
      message: 'State added successfully',
      state
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding state',
      error: error.message
    });
  }
};

exports.getStates = async (req, res) => {
  try {
    const states = await State.find().sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: states.length,
      states
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching states',
      error: error.message
    });
  }
};

exports.updateState = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive, cities } = req.body;
    
    const state = await State.findById(id);
    
    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }
    
    if (name) state.name = name;
    if (isActive !== undefined) state.isActive = isActive;
    if (cities) state.cities = cities.map(city => ({ 
      name: city, 
      isActive: true 
    }));
    
    await state.save();
    
    res.status(200).json({
      success: true,
      message: 'State updated successfully',
      state
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating state',
      error: error.message
    });
  }
};

// ==================== DOCTOR MANAGEMENT ====================
exports.addDoctor = async (req, res) => {
  try {
    const doctorData = req.body;
    
    if (req.file) {
      doctorData.image = `/uploads/doctors/${req.file.filename}`;
    }
    
    const doctor = new Doctor(doctorData);
    await doctor.save();
    
    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      doctor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding doctor',
      error: error.message
    });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching doctors',
      error: error.message
    });
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    if (req.file) {
      updateData.image = `/uploads/doctors/${req.file.filename}`;
    }
    
    const doctor = await Doctor.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully',
      doctor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating doctor',
      error: error.message
    });
  }
};

// ==================== TEST MANAGEMENT ====================
exports.addTest = async (req, res) => {
  try {
    const testData = req.body;
    
    const test = new Test(testData);
    await test.save();
    
    res.status(201).json({
      success: true,
      message: 'Test added successfully',
      test
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding test',
      error: error.message
    });
  }
};

exports.getTests = async (req, res) => {
  try {
    const tests = await Test.find().sort({ title: 1 });
    
    res.status(200).json({
      success: true,
      count: tests.length,
      tests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tests',
      error: error.message
    });
  }
};

exports.updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const test = await Test.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Test updated successfully',
      test
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating test',
      error: error.message
    });
  }
};

// ==================== PACKAGE MANAGEMENT ====================
exports.addPackage = async (req, res) => {
  try {
    const packageData = { ...req.body };

    // ================== PARSE JSON FIELDS ==================
    if (packageData.tests) {
      packageData.tests = JSON.parse(packageData.tests);
    }

    if (packageData.benefits) {
      packageData.benefits = JSON.parse(packageData.benefits);
    }

    if (packageData.suitableFor) {
      packageData.suitableFor = JSON.parse(packageData.suitableFor);
    }

    // ================== CAST TYPES ==================
    packageData.price = Number(packageData.price);
    packageData.originalPrice = Number(packageData.originalPrice || 0);
    packageData.profiles = Number(packageData.profiles || 0);
    packageData.testCount = Number(packageData.testCount || 0);
    packageData.parameterCount = Number(packageData.parameterCount || 0);

    packageData.isActive =
      packageData.isActive === 'true' || packageData.isActive === true;

    packageData.isPopular =
      packageData.isPopular === 'true' || packageData.isPopular === true;

    // ================== IMAGE ==================
    if (req.file) {
      packageData.image = `/uploads/packages/${req.file.filename}`;
    } else {
      delete packageData.image; // 🚀 prevents image: {}
    }

    const newPackage = new Package(packageData);
    await newPackage.save();

    res.status(201).json({
      success: true,
      message: 'Package added successfully',
      package: newPackage
    });

  } catch (error) {
    console.error('Add package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding package',
      error: error.message
    });
  }
};


exports.getPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: packages.length,
      packages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: error.message
    });
  }
};

// exports.updatePackage = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updateData = req.body;
    
//     const package = await Package.findByIdAndUpdate(
//       id,
//       updateData,
//       { new: true, runValidators: true }
//     );
    
//     if (!package) {
//       return res.status(404).json({
//         success: false,
//         message: 'Package not found'
//       });
//     }
    
//     res.status(200).json({
//       success: true,
//       message: 'Package updated successfully',
//       package
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Error updating package',
//       error: error.message
//     });
//   }
// };
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = { ...req.body };

    // ================== REMOVE BAD IMAGE ==================
    if (!req.file) {
      delete updateData.image; // 🚀 THIS FIXES THE ERROR
    }

    // ================== PARSE JSON ==================
    if (updateData.tests) {
      updateData.tests = JSON.parse(updateData.tests);
    }

    if (updateData.benefits) {
      updateData.benefits = JSON.parse(updateData.benefits);
    }

    if (updateData.suitableFor) {
      updateData.suitableFor = JSON.parse(updateData.suitableFor);
    }

    // ================== CAST TYPES ==================
    updateData.price = Number(updateData.price);
    updateData.originalPrice = Number(updateData.originalPrice || 0);
    updateData.profiles = Number(updateData.profiles || 0);
    updateData.testCount = Number(updateData.testCount || 0);
    updateData.parameterCount = Number(updateData.parameterCount || 0);

    updateData.isActive =
      updateData.isActive === 'true' || updateData.isActive === true;

    updateData.isPopular =
      updateData.isPopular === 'true' || updateData.isPopular === true;

    // ================== IMAGE (ONLY IF FILE EXISTS) ==================
    if (req.file) {
      updateData.image = `/uploads/packages/${req.file.filename}`;
    }

    const updatedPackage = await Package.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Package updated successfully',
      package: updatedPackage
    });

  } catch (error) {
    console.error('Update package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating package',
      error: error.message
    });
  }
};



// ==================== PRESCRIPTION MANAGEMENT ====================
exports.getPrescriptions = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    const prescriptions = await Prescription.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'phoneNumber fullName');
    
    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
};

exports.updatePrescriptionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const prescription = await Prescription.findById(id);
    
    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }
    
    prescription.status = status;
    if (notes) prescription.notes = notes;
    
    if (status === 'viewed') {
      prescription.viewedBy = req.user.id;
      prescription.viewedAt = new Date();
    }
    
    await prescription.save();
    
    res.status(200).json({
      success: true,
      message: 'Prescription updated successfully',
      prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating prescription',
      error: error.message
    });
  }
};

// ==================== ORDER MANAGEMENT ====================
exports.getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    const skip = (page - 1) * limit;
    
    if (status) {
      filter.status = status;
    }
    
    const orders = await Order.find(filter)
      .populate('user', 'phoneNumber fullName')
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

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    order.status = status;
    await order.save();
    
    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
};

// ==================== DASHBOARD STATISTICS ====================
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [
      totalUsers,
      totalOrders,
      totalPrescriptions,
      todayOrders,
      pendingOrders,
      totalDoctors,
      totalTests
    ] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Prescription.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: 'pending' }),
      Doctor.countDocuments(),
      Test.countDocuments()
    ]);
    
    const revenue = await Order.aggregate([
      { $match: { 'payment.status': 'completed' } },
      { $group: { _id: null, total: { $sum: '$finalAmount' } } }
    ]);
    
    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalPrescriptions,
        todayOrders,
        pendingOrders,
        totalDoctors,
        totalTests,
        totalRevenue: revenue[0]?.total || 0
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

// ==================== REPORT UPLOAD ====================
exports.uploadReport = async (req, res) => {
  try {
    const { orderId, title, description } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Report file is required'
      });
    }
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    const report = {
      title: title || `Report ${order.reports.length + 1}`,
      fileUrl: `/uploads/reports/${req.file.filename}`,
      uploadedAt: new Date(),
      uploadedBy: req.user.id,
      description
    };
    
    order.reports.push(report);
    await order.save();
    
    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading report',
      error: error.message
    });
  }
};

// ==================== TIME SLOT MANAGEMENT ====================
exports.addTimeSlot = async (req, res) => {
  try {
    const { date, slotType, startTime, endTime, maxBookings } = req.body;
    
    const timeSlot = new TimeSlot({
      date,
      slotType,
      startTime,
      endTime,
      maxBookings: maxBookings || 10
    });
    
    await timeSlot.save();
    
    res.status(201).json({
      success: true,
      message: 'Time slot added successfully',
      timeSlot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding time slot',
      error: error.message
    });
  }
};

exports.getTimeSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { isAvailable: true };
    
    if (date) {
      filter.date = new Date(date);
    }
    
    const timeSlots = await TimeSlot.find(filter).sort({ date: 1, startTime: 1 });
    
    res.status(200).json({
      success: true,
      count: timeSlots.length,
      timeSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching time slots',
      error: error.message
    });
  }
};