// src/controllers/public.controller.js
const State = require('../models/state.model');
const Doctor = require('../models/doctor.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Prescription = require('../models/prescription.model');

// Get popular packages
exports.getPopularPackages = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const packages = await Package.find({ 
      isActive: true,
      isPopular: true 
    })
      .populate('tests.test')
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    // Get base URL for absolute image paths
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    // Format packages for frontend
    const formattedPackages = packages.map(pkg => {
      // Create absolute image URL
      let imageUrl = `${baseUrl}/images/default-package.jpg`; // Default as absolute URL
      if (pkg.image) {
        if (pkg.image.startsWith('http')) {
          imageUrl = pkg.image; // Already absolute URL
        } else if (pkg.image.startsWith('/uploads/')) {
          imageUrl = `${baseUrl}${pkg.image}`; // Convert relative to absolute
        } else if (pkg.image.startsWith('/')) {
          imageUrl = `${baseUrl}${pkg.image}`; // Any other absolute path
        } else {
          imageUrl = `${baseUrl}/uploads/${pkg.image}`; // Filename only
        }
      }
      
      // Calculate discount percentage
      let discountPercentage = '0%';
      if (pkg.originalPrice && pkg.price && pkg.originalPrice > pkg.price) {
        discountPercentage = `${Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)}%`;
      }
      
      // Format Indian rupee
      const formatIndianRupee = (amount) => {
        if (!amount) return '₹0';
        return '₹' + amount.toLocaleString('en-IN');
      };
      
      return {
        id: pkg._id.toString(),
        title: pkg.name,
        image: imageUrl,
        profiles: pkg.profiles ? `${pkg.profiles} Profiles` : '0 Profiles',
        tests: pkg.testCount ? `${pkg.testCount} Tests` : '0 Tests',
        parameters: pkg.parameterCount ? `${pkg.parameterCount} Parameters` : '0 Parameters',
        gender: pkg.suitableFor?.join(', ') || 'Male, Female',
        originalPrice: formatIndianRupee(pkg.originalPrice),
        discountedPrice: formatIndianRupee(pkg.price),
        discount: discountPercentage,
        link: `/package/${pkg._id}`
      };
    });
    
    res.status(200).json({
      success: true,
      count: formattedPackages.length,
      packages: formattedPackages
    });
  } catch (error) {
    console.error('Error fetching popular packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching popular packages',
      error: error.message
    });
  }
};

// Get all packages
exports.getPackages = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    const skip = (page - 1) * limit;
    
    const packages = await Package.find(filter)
      .populate('tests.test')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPopular: -1, name: 1 });
    
    const total = await Package.countDocuments(filter);
    
    // Get base URL for absolute image paths
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    // Format packages for frontend
    const formattedPackages = packages.map(pkg => {
      // Create absolute image URL
      let imageUrl = `${baseUrl}/images/default-package.jpg`; // Default as absolute URL
      if (pkg.image) {
        if (pkg.image.startsWith('http')) {
          imageUrl = pkg.image; // Already absolute URL
        } else if (pkg.image.startsWith('/uploads/')) {
          imageUrl = `${baseUrl}${pkg.image}`; // Convert relative to absolute
        } else if (pkg.image.startsWith('/')) {
          imageUrl = `${baseUrl}${pkg.image}`; // Any other absolute path
        } else {
          imageUrl = `${baseUrl}/uploads/${pkg.image}`; // Filename only
        }
      }
      
      // Calculate discount percentage
      let discount = 0;
      if (pkg.originalPrice && pkg.price && pkg.originalPrice > pkg.price) {
        discount = Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100);
      }
      
      return {
        id: pkg._id.toString(),
        name: pkg.name,
        image: imageUrl,
        profiles: pkg.profiles || 0,
        tests: pkg.testCount || 0,
        parameters: pkg.parameterCount || 0,
        mrp: pkg.originalPrice || 0,
        price: pkg.price || 0,
        discount: discount,
        category: pkg.category?.toLowerCase() || 'general',
        description: pkg.description,
        isPopular: pkg.isPopular
      };
    });
    
    res.status(200).json({
      success: true,
      count: packages.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      packages: formattedPackages
    });
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: error.message
    });
  }
};
// Get all active states
exports.getStates = async (req, res) => {
  try {
    const states = await State.find({ isActive: true })
      .select('name cities')
      .sort({ name: 1 });
    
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

// Get cities by state
exports.getCities = async (req, res) => {
  try {
    const state = await State.findById(req.params.stateId);
    
    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }
    
    const cities = state.cities.filter(city => city.isActive).map(city => city.name);
    
    res.status(200).json({
      success: true,
      cities
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cities',
      error: error.message
    });
  }
};

// Search functionality
exports.search = async (req, res) => {
  try {
    const { query, state, type } = req.query;
    let results = {};
    
    // Search doctors
    if (!type || type === 'doctor') {
      const doctorFilter = {};
      if (query) {
        doctorFilter.$or = [
          { name: { $regex: query, $options: 'i' } },
          { specialization: { $regex: query, $options: 'i' } }
        ];
      }
      if (state) {
        doctorFilter.state = state;
      }
      doctorFilter.isAvailable = true;
      
      results.doctors = await Doctor.find(doctorFilter)
        .populate('state', 'name')
        .limit(10);
    }
    
    // Search tests
    if (!type || type === 'test') {
      const testFilter = {};
      if (query) {
        testFilter.$or = [
          { title: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } }
        ];
      }
      
      results.tests = await Test.find(testFilter).limit(10);
    }
    
    // Search packages
    if (!type || type === 'package') {
      const packageFilter = {};
      if (query) {
        packageFilter.$or = [
          { name: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } }
        ];
      }
      
      results.packages = await Package.find(packageFilter).limit(10);
    }
    
    res.status(200).json({
      success: true,
      results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing search',
      error: error.message
    });
  }
};

// Get all doctors
exports.getDoctors = async (req, res) => {
  try {
    const { state, specialization, page = 1, limit = 10 } = req.query;
    const filter = { isAvailable: true };
    
    if (state) filter.state = state;
    if (specialization) filter.specialization = specialization;
    
    const skip = (page - 1) * limit;
    
    const doctors = await Doctor.find(filter)
      .populate('state', 'name')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPopular: -1, name: 1 });
    
    const total = await Doctor.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: doctors.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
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

// Get doctor by ID
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('state', 'name');
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      doctor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching doctor',
      error: error.message
    });
  }
};

// Get all tests
exports.getTests = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    
    const skip = (page - 1) * limit;
    
    const tests = await Test.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPopular: -1, title: 1 });
    
    const total = await Test.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: tests.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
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

// Get test by ID
exports.getTestById = async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }
    
    res.status(200).json({
      success: true,
      test
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching test',
      error: error.message
    });
  }
};

// Get all packages
exports.getPackages = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    
    const skip = (page - 1) * limit;
    
    const packages = await Package.find(filter)
      .populate('tests.test')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPopular: -1, name: 1 });
    
    const total = await Package.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: packages.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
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

// Get package by ID
exports.getPackageById = async (req, res) => {
  try {
    const package = await Package.findById(req.params.id)
      .populate('tests.test');
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }
    
    res.status(200).json({
      success: true,
      package
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: error.message
    });
  }
};

// Get testimonials (placeholder - create Testimonial model later)
exports.getTestimonials = async (req, res) => {
  try {
    // Placeholder - create Testimonial model
    const testimonials = [
      {
        name: 'Patient 1',
        rating: 5,
        comment: 'Excellent service!',
        date: new Date()
      }
    ];
    
    res.status(200).json({
      success: true,
      testimonials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching testimonials',
      error: error.message
    });
  }
};

// Get about content (placeholder)
exports.getAboutContent = async (req, res) => {
  try {
    const aboutContent = {
      title: 'About Us',
      description: 'We are a leading healthcare provider...',
      mission: 'Our mission is...',
      journey: [
        { year: '2010', title: 'Founded', description: 'Started our journey' }
      ]
    };
    
    res.status(200).json({
      success: true,
      about: aboutContent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching about content',
      error: error.message
    });
  }
};

// Get branches (placeholder - create Branch model later)
exports.getBranches = async (req, res) => {
  try {
    const branches = [
      {
        name: 'Main Branch',
        location: 'Mumbai',
        phone: '+91 9876543210'
      }
    ];
    
    res.status(200).json({
      success: true,
      branches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching branches',
      error: error.message
    });
  }
};

// Upload prescription
exports.uploadPrescription = async (req, res) => {
  try {
    const { name, email, phoneNumber, city } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Prescription file is required'
      });
    }
    
    const prescription = new Prescription({
      name,
      email,
      phoneNumber,
      city,
      prescriptionFile: `/uploads/prescriptions/${req.file.filename}`,
      status: 'new'
    });
    
    await prescription.save();
    
    res.status(201).json({
      success: true,
      message: 'Prescription uploaded successfully',
      prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading prescription',
      error: error.message
    });
  }
};

// Submit home collection request
exports.submitHomeCollection = async (req, res) => {
  try {
    const { name, phoneNumber, city } = req.body;
    
    // TODO: Implement OTP verification
    // For now, just return success
    
    res.status(200).json({
      success: true,
      message: 'Home collection request submitted successfully',
      data: {
        name,
        phoneNumber,
        city,
        requestId: `HC${Date.now()}`
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting request',
      error: error.message
    });
  }
};

// Get privacy policy
exports.getPrivacyPolicy = async (req, res) => {
  try {
    const policy = {
      title: 'Privacy Policy',
      content: 'Your privacy is important to us...',
      updatedAt: new Date()
    };
    
    res.status(200).json({
      success: true,
      policy
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching privacy policy',
      error: error.message
    });
  }
};

// Get terms and conditions
exports.getTerms = async (req, res) => {
  try {
    const terms = {
      title: 'Terms and Conditions',
      content: 'Please read these terms carefully...',
      updatedAt: new Date()
    };
    
    res.status(200).json({
      success: true,
      terms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching terms',
      error: error.message
    });
  }
};

// Get disclaimer
exports.getDisclaimer = async (req, res) => {
  try {
    const disclaimer = {
      title: 'Disclaimer',
      content: 'The information provided on this website...',
      updatedAt: new Date()
    };
    
    res.status(200).json({
      success: true,
      disclaimer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching disclaimer',
      error: error.message
    });
  }
};