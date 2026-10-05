
module.exports = {

  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  JWT_SECRET: process.env.JWT_SECRET ,
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',

  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,

  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW) || 15,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX) || 100,

  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 10,
  ALLOWED_FILE_TYPES: (process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf,webp').split(','),

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/medical_db',

  ORDER_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    SAMPLE_COLLECTED: 'sample_collected',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },

  PAYMENT_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded',
    PARTIALLY_REFUNDED: 'partially_refunded'
  },

  PRESCRIPTION_STATUS: {
    NEW: 'new',
    VIEWED: 'viewed',
    CONTACTED: 'contacted',
    PROCESSED: 'processed'
  },

  USER_ROLES: {
    USER: 'user',
    ADMIN: 'admin'
  },

  ADDRESS_TYPES: ['home', 'work', 'other'],

  MEMBER_RELATIONS: ['self', 'spouse', 'child', 'parent', 'other'],

  GENDER_OPTIONS: ['male', 'female', 'other'],

  TIME_SLOT_TYPES: ['morning', 'afternoon', 'evening'],

  COLLECTION_TYPES: ['home', 'lab']
};