// src/controllers/public.controller.js
const State = require('../models/state.model');
const Doctor = require('../models/doctor.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Testimonial = require('../models/testimonial.model');
const Prescription = require('../models/prescription.model');
const About = require('../models/about.model');

// Get active about page content (for website)
exports.getAboutContent = async (req, res) => {
  try {
    const about = await About.findOne({ isActive: true }).lean();
    
    if (!about) {
      return res.status(404).json({
        success: false,
        message: 'About page not found or inactive'
      });
    }
    
    // Format images with full URLs
    const formattedAbout = { ...about };
    
    if (formattedAbout.images && formattedAbout.images.length > 0) {
      formattedAbout.images = formattedAbout.images.map(image => {
        if (image && !image.startsWith('http')) {
          return `${req.protocol}://${req.get('host')}${image}`;
        }
        return image;
      });
    }
    
    // Format board of directors images
    if (formattedAbout.boardOfDirectors && formattedAbout.boardOfDirectors.length > 0) {
      formattedAbout.boardOfDirectors = formattedAbout.boardOfDirectors.map(member => {
        if (member.image && !member.image.startsWith('http')) {
          return {
            ...member,
            image: `${req.protocol}://${req.get('host')}${member.image}`
          };
        }
        return member;
      });
    }
    
    res.status(200).json({
      success: true,
      about: formattedAbout
    });
    
  } catch (error) {
    console.error('Error fetching about content:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching about content',
      error: error.message
    });
  }
};
// Get popular tests for homepage
exports.getPopularTests = async (req, res) => {
  try {
    const { limit = 12 } = req.query;
    
    const tests = await Test.find({ 
      isActive: true,
      isPopular: true 
    })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .lean();
    
    // Format tests for frontend
    const formattedTests = tests.map(test => {
      // Get full image URL
      let imageUrl = getDefaultTestIcon(test.category);
      if (test.image) {
        if (test.image.startsWith('http')) {
          imageUrl = test.image;
        } else {
          imageUrl = `${req.protocol}://${req.get('host')}${test.image}`;
        }
      }
      
      // Calculate discount
      let discount = 0;
      let discountedPrice = test.price;
      if (test.discountedPrice && test.price && test.discountedPrice < test.price) {
        discount = Math.round(((test.price - test.discountedPrice) / test.price) * 100);
        discountedPrice = test.discountedPrice;
      }
      
      // Get category badge color
      const categoryColor = getCategoryColor(test.category);
      
      return {
        id: test._id.toString(),
        title: test.title,
        description: test.description || 'Comprehensive diagnostic test',
        parameters: test.numberOfParameters ? `${test.numberOfParameters} Parameters` : 'Basic Test',
        originalPrice: test.price,
        discountedPrice: discountedPrice,
        discount: discount > 0 ? `${discount}%` : '0%',
        discountPercentage: discount,
        link: `/tests/${test._id}/${test.slug || test.title.toLowerCase().replace(/\s+/g, '-')}`,
        category: test.category || 'General Test',
        categoryColor: categoryColor,
        image: imageUrl,
        sampleType: test.sampleType || 'Blood',
        reportTime: test.reportTime || '24 hours',
        preparationTime: test.preparationTime || 24,
        isPopular: test.isPopular || false
      };
    });
    
    res.status(200).json({
      success: true,
      count: formattedTests.length,
      tests: formattedTests
    });
    
  } catch (error) {
    console.error('Error fetching popular tests:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching popular tests',
      error: error.message
    });
  }
};

// Get all tests with filters (for Test.jsx page)
exports.getAllTests = async (req, res) => {
  try {
    const { 
      category = 'all', 
      page = 1, 
      limit = 12, 
      search,
      sort = 'popular', 
      minPrice,
      maxPrice 
    } = req.query;
    
    const filter = { isActive: true };
    
    // Category filter
    if (category && category !== 'all') {
      filter.category = { $regex: new RegExp(category, 'i') };
    }
    
    // Search filter
    if (search && search.trim() !== '') {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { sampleType: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Price filter
    const priceFilter = {};
    if (minPrice && !isNaN(minPrice)) {
      priceFilter.$gte = parseFloat(minPrice);
    }
    if (maxPrice && !isNaN(maxPrice)) {
      priceFilter.$lte = parseFloat(maxPrice);
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
    
    // Sorting
    let sortQuery = {};
    switch(sort) {
      case 'price-low':
        sortQuery = { price: 1 };
        break;
      case 'price-high':
        sortQuery = { price: -1 };
        break;
      case 'newest':
        sortQuery = { createdAt: -1 };
        break;
      case 'name':
        sortQuery = { title: 1 };
        break;
      case 'popular':
      default:
        sortQuery = { isPopular: -1, createdAt: -1 };
        break;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get tests with pagination
    const [tests, total] = await Promise.all([
      Test.find(filter)
        .sort(sortQuery)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Test.countDocuments(filter)
    ]);
    
    // Get unique categories from ALL active tests
    const allCategories = await Test.distinct('category', { 
      isActive: true,
      category: { $ne: null, $ne: '' } 
    });
    
    // Format categories for frontend
    const categories = [
      {
        id: 'all',
        name: 'All Tests',
        icon: getDefaultTestIcon('all'),
        count: total
      },
      ...allCategories.filter(cat => cat).map(category => ({
        id: category.toLowerCase(),
        name: category,
        icon: getDefaultTestIcon(category),
        count: 0 // Will be populated in frontend
      }))
    ];
    
    // Format tests for frontend
    const formattedTests = tests.map(test => {
      // Get full image URL
      let imageUrl = getDefaultTestIcon(test.category);
      if (test.image) {
        if (test.image.startsWith('http')) {
          imageUrl = test.image;
        } else {
          imageUrl = `${req.protocol}://${req.get('host')}${test.image}`;
        }
      }
      
      // Calculate discount
      let discount = 0;
      let discountedPrice = test.price;
      if (test.discountedPrice && test.price && test.discountedPrice < test.price) {
        discount = Math.round(((test.price - test.discountedPrice) / test.price) * 100);
        discountedPrice = test.discountedPrice;
      }
      
      return {
        id: test._id.toString(),
        name: test.title,
        description: test.description || 'Comprehensive diagnostic test',
        category: test.category?.toLowerCase() || 'general',
        price: discountedPrice,
        mrp: test.price,
        discount: discount,
        icon: imageUrl,
        isPopular: test.isPopular || false,
        sampleType: test.sampleType || 'Blood',
        reportTime: test.reportTime || '24 hours',
        parameters: test.numberOfParameters || 1,
        preparationTime: test.preparationTime || 24,
        slug: test.slug || test.title.toLowerCase().replace(/\s+/g, '-'),
        inclusions: test.inclusions ? test.inclusions.split(',').map(item => item.trim()) : [],
        exclusions: test.exclusions ? test.exclusions.split(',').map(item => item.trim()) : [],
        instructions: test.instructions ? test.instructions.split('\n') : []
      };
    });
    
    // Get category counts
    const categoryCounts = await Test.aggregate([
      { $match: { isActive: true, category: { $ne: null, $ne: '' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    // Update category counts
    categories.forEach(cat => {
      if (cat.id !== 'all') {
        const found = categoryCounts.find(c => 
          c._id.toLowerCase() === cat.id.toLowerCase()
        );
        cat.count = found ? found.count : 0;
      }
    });
    
    res.status(200).json({
      success: true,
      count: formattedTests.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      categories,
      tests: formattedTests,
      filters: {
        category,
        search: search || '',
        sort,
        minPrice: minPrice || '',
        maxPrice: maxPrice || ''
      }
    });
    
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tests',
      error: error.message
    });
  }
};

// Get single test by ID or slug
exports.getTestById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if ID is a valid ObjectId
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    
    let test;
    if (isObjectId) {
      // Find by ID
      test = await Test.findOne({ _id: id, isActive: true }).lean();
    } else {
      // Find by slug
      test = await Test.findOne({ slug: id, isActive: true }).lean();
    }
    
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }
    
    // Get full image URL
    let imageUrl = getDefaultTestIcon(test.category);
    if (test.image) {
      if (test.image.startsWith('http')) {
        imageUrl = test.image;
      } else {
        imageUrl = `${req.protocol}://${req.get('host')}${test.image}`;
      }
    }
    
    // Calculate discount
    let discount = 0;
    let discountedPrice = test.price;
    let savings = 0;
    if (test.discountedPrice && test.price && test.discountedPrice < test.price) {
      discount = Math.round(((test.price - test.discountedPrice) / test.price) * 100);
      discountedPrice = test.discountedPrice;
      savings = test.price - test.discountedPrice;
    }
    
    // Format parameters
    const parameters = test.parameters || [];
    
    // Format inclusions and exclusions
    const inclusions = test.inclusions ? 
      test.inclusions.split(',').map(item => item.trim()).filter(item => item) : [];
    const exclusions = test.exclusions ? 
      test.exclusions.split(',').map(item => item.trim()).filter(item => item) : [];
    const instructions = test.instructions ? 
      test.instructions.split('\n').map(item => item.trim()).filter(item => item) : [];
    
    // Get related tests (same category)
    const relatedTests = await Test.find({
      _id: { $ne: test._id },
      category: test.category,
      isActive: true
    })
    .limit(4)
    .lean()
    .then(tests => tests.map(t => ({
      id: t._id.toString(),
      title: t.title,
      price: t.discountedPrice || t.price,
      originalPrice: t.price,
      discount: t.discountedPrice && t.price ? 
        Math.round(((t.price - t.discountedPrice) / t.price) * 100) : 0,
      image: t.image ? 
        (t.image.startsWith('http') ? t.image : `${req.protocol}://${req.get('host')}${t.image}`) : 
        getDefaultTestIcon(t.category),
      slug: t.slug
    })));
    
    const formattedTest = {
      id: test._id.toString(),
      title: test.title,
      description: test.description || '',
      category: test.category || 'General',
      price: discountedPrice,
      originalPrice: test.price,
      discountPercentage: discount,
      savings: savings,
      image: imageUrl,
      sampleType: test.sampleType || 'Blood',
      reportTime: test.reportTime || '24 hours',
      preparationTime: test.preparationTime || 24,
      preparationInstructions: test.preparationInstructions || '',
      numberOfParameters: test.numberOfParameters || 0,
      parameters: parameters,
      inclusions: inclusions,
      exclusions: exclusions,
      instructions: instructions,
      isPopular: test.isPopular || false,
      createdAt: test.createdAt,
      slug: test.slug,
      metaTitle: test.metaTitle || test.title,
      metaDescription: test.metaDescription || test.description?.substring(0, 160) || '',
      metaKeywords: test.metaKeywords || [test.category, test.sampleType, 'diagnostic test'],
      relatedTests: relatedTests
    };
    
    res.status(200).json({
      success: true,
      test: formattedTest
    });
    
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching test',
      error: error.message
    });
  }
};

// Helper functions
function getDefaultTestIcon(category) {
  const categoryIcons = {
    'blood': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png',
    'thyroid': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png',
    'liver': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png',
    'kidney': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png',
    'heart': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png',
    'bone': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/bone.png',
    'diabetes': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/diabetes.png',
    'hormone': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png',
    'vitamin': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png',
    'all': 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png'
  };
  
  if (!category) return categoryIcons.all;
  
  const normalizedCategory = category.toLowerCase();
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (normalizedCategory.includes(key)) {
      return icon;
    }
  }
  
  return categoryIcons.all;
}

function getCategoryColor(category) {
  const colors = {
    'Blood Test': 'bg-red-100 text-red-700',
    'Thyroid': 'bg-orange-100 text-orange-700',
    'Liver': 'bg-green-100 text-green-700',
    'Kidney': 'bg-blue-100 text-blue-700',
    'Heart': 'bg-red-100 text-red-700',
    'Diabetes': 'bg-purple-100 text-purple-700',
    'Hormone': 'bg-pink-100 text-pink-700',
    'Vitamin': 'bg-yellow-100 text-yellow-700',
    'Bone': 'bg-gray-100 text-gray-700',
    'General': 'bg-gray-100 text-gray-700'
  };
  
  if (!category) return colors.General;
  
  const normalizedCategory = category.toLowerCase();
  for (const [key, color] of Object.entries(colors)) {
    if (normalizedCategory.includes(key.toLowerCase())) {
      return color;
    }
  }
  
  return colors.General;
}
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
exports.getAllTestimonials = async (req, res) => {
  try {
    // Get ALL testimonials (no pagination, no filters)
    const testimonials = await Testimonial.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    
    // Format testimonials with full image URLs
    const formattedTestimonials = testimonials.map(testimonial => {
      const testimonialObj = { ...testimonial };
      
      // Add full image URL
      if (testimonialObj.image && !testimonialObj.image.startsWith('http')) {
        testimonialObj.image = `${req.protocol}://${req.get('host')}${testimonialObj.image}`;
      }
      
      return testimonialObj;
    });
    
    res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials: formattedTestimonials
    });
    
  } catch (error) {
    console.error('Error fetching all testimonials:', error);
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

const Coupon = require('../models/coupon.model');
exports.validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    if (coupon.validUntil && new Date() > new Date(coupon.validUntil))
      return res.status(400).json({ success: false, message: 'Coupon has expired' });
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses)
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    if (orderAmount && coupon.minOrderAmount && orderAmount < coupon.minOrderAmount)
      return res.status(400).json({ success: false, message: `Minimum order amount is ₹${coupon.minOrderAmount}` });
    res.json({
      success: true,
      message: `Coupon applied! You get ${coupon.discountPercentage}% off`,
      coupon: { code: coupon.code, discountPercentage: coupon.discountPercentage, description: coupon.description }
    });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};