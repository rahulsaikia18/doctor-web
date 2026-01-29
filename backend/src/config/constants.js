// src/config/constants.js
module.exports = {
  // Server
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  
  // Firebase
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
  
  // Razorpay
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  
  // Security
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW) || 15,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  
  // File Upload
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 10, // MB
  ALLOWED_FILE_TYPES: (process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf,webp').split(','),
  
  // Database
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/medical_db',
  
  // Order Status
  ORDER_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    SAMPLE_COLLECTED: 'sample_collected',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },
  
  // Payment Status
  PAYMENT_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded',
    PARTIALLY_REFUNDED: 'partially_refunded'
  },
  
  // Prescription Status
  PRESCRIPTION_STATUS: {
    NEW: 'new',
    VIEWED: 'viewed',
    CONTACTED: 'contacted',
    PROCESSED: 'processed'
  },
  
  // User Roles
  USER_ROLES: {
    USER: 'user',
    ADMIN: 'admin'
  },
  
  // Address Types
  ADDRESS_TYPES: ['home', 'work', 'other'],
  
  // Member Relations
  MEMBER_RELATIONS: ['self', 'spouse', 'child', 'parent', 'other'],
  
  // Gender Options
  GENDER_OPTIONS: ['male', 'female', 'other'],
  
  // Time Slot Types
  TIME_SLOT_TYPES: ['morning', 'afternoon', 'evening'],
  
  // Collection Types
  COLLECTION_TYPES: ['home', 'lab']
};