// src/controllers/admin.controller.js
const State = require('../models/state.model');
const Doctor = require('../models/doctor.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Prescription = require('../models/prescription.model');
const Order = require('../models/order.model');
const User = require('../models/user.model');
const path = require('path');
const fs = require('fs');

// State Management
exports.addState = async (req, res) => {
  try {
    const { name, cities } = req.body;
    
    const state = new State({
      name,
      cities: cities || [],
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

// Doctor Management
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

// Get all prescriptions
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

// Update prescription status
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

// Dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalPrescriptions = await Prescription.countDocuments();
    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    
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