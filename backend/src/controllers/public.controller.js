
const State = require('../models/state.model');
const Doctor = require('../models/doctor.model');
const Test = require('../models/test.model');
const Package = require('../models/package.model');
const Testimonial = require('../models/testimonial.model');
const Prescription = require('../models/prescription.model');
const About = require('../models/about.model');
const Branch = require('../models/branch.model');
const Order = require('../models/order.model');
const path = require('path');
const fs = require('fs');
const { escapeRegex, parsePagination, verifyMediaToken, safeErrorMessage } = require('../utils/queryHelpers');

exports.getAboutContent = async (req, res) => {
  try {
    const about = await About.findOne({ isActive: true }).lean();

    if (!about) {
      return res.status(404).json({
        success: false,
        message: 'About page not found or inactive'
      });
    }

    const formattedAbout = { ...about };

    if (formattedAbout.images && formattedAbout.images.length > 0) {
      formattedAbout.images = formattedAbout.images.map(image => {
        if (image && !image.startsWith('http')) {
          return `${req.protocol}://${req.get('host')}${image}`;
        }
        return image;
      });
    }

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

exports.getPopularTests = async (req, res) => {
  try {
    const { limit } = parsePagination(req.query, 12, 50);

    const tests = await Test.find({
      isActive: true,
      isPopular: true
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

    const formattedTests = tests.map(test => {

      let imageUrl = getDefaultTestIcon(test.category);
      if (test.image) {
        if (test.image.startsWith('http')) {
          imageUrl = test.image;
        } else if (test.image.startsWith('/')) {
          imageUrl = test.image;
        } else {
          imageUrl = `/uploads/${test.image}`;
        }
      }

      let discount = 0;
      let discountedPrice = test.price;
      if (test.discountedPrice && test.price && test.discountedPrice < test.price) {
        discount = Math.round(((test.price - test.discountedPrice) / test.price) * 100);
        discountedPrice = test.discountedPrice;
      }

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

exports.getAllTests = async (req, res) => {
  try {
    const {
      category = 'all',
      page = 1,
      limit = 12,
      search,
      sort = 'popular',
      minPrice,
      maxPrice,
      organId
    } = req.query;

    const filter = { isActive: true };

    if (organId) {
      filter.organs = organId;
    }

    if (category && category !== 'all') {
      const safeCat = escapeRegex(category);
      if (safeCat) {
        filter.category = { $regex: new RegExp(safeCat, 'i') };
      }
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { category: { $regex: safeSearch, $options: 'i' } },
        { sampleType: { $regex: safeSearch, $options: 'i' } }
      ];
    }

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

    const { page: safePage, limit: safeLimit, skip } = parsePagination(req.query, 12, 100);

    const [tests, total] = await Promise.all([
      Test.find(filter)
        .sort(sortQuery)
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Test.countDocuments(filter)
    ]);

    const allCategories = await Test.distinct('category', {
      isActive: true,
      category: { $ne: null, $ne: '' }
    });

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
        count: 0
      }))
    ];

    const formattedTests = tests.map(test => {

      let imageUrl = getDefaultTestIcon(test.category);
      if (test.image) {
        if (test.image.startsWith('http')) {
          imageUrl = test.image;
        } else {
          imageUrl = `${req.protocol}://${req.get('host')}${test.image}`;
        }
      }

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

    const categoryCounts = await Test.aggregate([
      { $match: { isActive: true, category: { $ne: null, $ne: '' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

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
      totalPages: Math.ceil(total / safeLimit),
      currentPage: safePage,
      categories,
      tests: formattedTests,
      filters: {
        category,
        search: search || '',
        sort,
        minPrice: minPrice || '',
        maxPrice: maxPrice || '',
        organId: organId || ''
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

exports.getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

    let test;
    if (isObjectId) {

      test = await Test.findOne({ _id: id, isActive: true }).lean();
    } else {

      test = await Test.findOne({ slug: id, isActive: true }).lean();
    }

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    let imageUrl = getDefaultTestIcon(test.category);
    if (test.image) {
      if (test.image.startsWith('http')) {
        imageUrl = test.image;
      } else if (test.image.startsWith('/')) {
        imageUrl = test.image;
      } else {
        imageUrl = `/uploads/${test.image}`;
      }
    }

    let discount = 0;
    let discountedPrice = test.price;
    let savings = 0;
    if (test.discountedPrice && test.price && test.discountedPrice < test.price) {
      discount = Math.round(((test.price - test.discountedPrice) / test.price) * 100);
      discountedPrice = test.discountedPrice;
      savings = test.price - test.discountedPrice;
    }

    const parameters = test.parameters || [];

    const inclusions = test.inclusions ?
      test.inclusions.split(',').map(item => item.trim()).filter(item => item) : [];
    const exclusions = test.exclusions ?
      test.exclusions.split(',').map(item => item.trim()).filter(item => item) : [];
    const instructions = test.instructions ?
      test.instructions.split('\n').map(item => item.trim()).filter(item => item) : [];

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
        (t.image.startsWith('http') ? t.image : (t.image.startsWith('/') ? t.image : `/uploads/${t.image}`)) :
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

function getDefaultTestIcon(category) {
  return null;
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

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const formattedPackages = packages.map(pkg => {

      let imageUrl = null;
      if (pkg.image) {
        if (pkg.image.startsWith('http')) {
          imageUrl = pkg.image;
        } else if (pkg.image.startsWith('/')) {
          imageUrl = pkg.image;
        } else {
          imageUrl = `/uploads/${pkg.image}`;
        }
      }

      let discountPercentage = '0%';
      if (pkg.originalPrice && pkg.price && pkg.originalPrice > pkg.price) {
        discountPercentage = `${Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)}%`;
      }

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
        price: pkg.price || 0,
        originalPriceNum: pkg.originalPrice || 0,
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

exports.getPackages = async (req, res) => {
  try {
    const { category, organId, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (organId) {
      filter.organs = organId;
    }

    const skip = (page - 1) * limit;

    const packages = await Package.find(filter)
      .populate('tests.test')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPopular: -1, name: 1 });

    const total = await Package.countDocuments(filter);

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const formattedPackages = packages.map(pkg => {

      let imageUrl = null;
      if (pkg.image) {
        if (pkg.image.startsWith('http')) {
          imageUrl = pkg.image;
        } else if (pkg.image.startsWith('/')) {
          imageUrl = pkg.image;
        } else {
          imageUrl = `/uploads/${pkg.image}`;
        }
      }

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

exports.createTestimonial = async (req, res) => {
  try {
    const { name, rating, comment, designation } = req.body;

    if (!name || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Name, rating, and comment are required fields'
      });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const newTestimonial = await Testimonial.create({
      name: String(name).trim().slice(0, 100),
      rating: Math.round(numericRating),
      comment: String(comment).trim().slice(0, 1000),
      designation: designation ? String(designation).trim().slice(0, 100) : 'Customer',
      isActive: true,
      verified: false,
      featured: false
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      testimonial: newTestimonial
    });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting feedback',
      error: error.message
    });
  }
};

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

exports.search = async (req, res) => {
  try {
    const { query, state, type } = req.query;
    const escapedQuery = query ? String(query).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    let results = {};

    if (!type || type === 'doctor') {
      const doctorFilter = {};
      if (escapedQuery) {
        doctorFilter.$or = [
          { name: { $regex: escapedQuery, $options: 'i' } },
          { specialization: { $regex: escapedQuery, $options: 'i' } }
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

    if (!type || type === 'test') {
      const testFilter = { isActive: true };
      if (escapedQuery) {
        testFilter.$or = [
          { title: { $regex: escapedQuery, $options: 'i' } },
          { category: { $regex: escapedQuery, $options: 'i' } }
        ];
      }

      results.tests = await Test.find(testFilter).limit(10);
    }

    if (!type || type === 'package') {
      const packageFilter = { isActive: true };
      if (escapedQuery) {
        packageFilter.$or = [
          { name: { $regex: escapedQuery, $options: 'i' } },
          { category: { $regex: escapedQuery, $options: 'i' } }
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

exports.getDoctors = async (req, res) => {
  try {
    const { state, city, specialization, page = 1, limit = 10, search } = req.query;
    const filter = { isAvailable: true };

    if (state) filter.state = state;
    if (city) filter.cities = city;
    if (specialization) filter.specialization = specialization;

    if (search && typeof search === 'string' && search.trim() !== '') {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { specialization: { $regex: safeSearch, $options: 'i' } },
        { 'languages': { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const { page: safePage, limit: safeLimit, skip } = parsePagination(req.query, 10, 50);

    const doctors = await Doctor.find(filter)
      .populate('state', 'name')
      .skip(skip)
      .limit(safeLimit)
      .sort({ isPopular: -1, name: 1 });

    const total = await Doctor.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: doctors.length,
      total,
      totalPages: Math.ceil(total / safeLimit),
      currentPage: safePage,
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

exports.getAllTestimonials = async (req, res) => {
  try {

    const testimonials = await Testimonial.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const formattedTestimonials = testimonials.map(testimonial => {
      const testimonialObj = { ...testimonial };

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

exports.getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: branches.length,
      branches
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching branches',
      error: error.message
    });
  }
};

exports.uploadPrescription = async (req, res) => {
  try {
    const { name, email, phoneNumber, city, notes } = req.body;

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
      notes,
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

exports.submitHomeCollection = async (req, res) => {
  try {
    const { name, phoneNumber, city } = req.body;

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
    if (!code || typeof code !== 'string') {
      return res.status(400).json({ success: false, message: 'Coupon code is required' });
    }
    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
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
  } catch (e) { res.status(500).json({ success: false, message: safeErrorMessage(e) }); }
};

exports.downloadSignedReportMedia = async (req, res) => {
  try {
    const { orderId, reportId } = req.params;
    const { token, exp } = req.query;

    if (!verifyMediaToken(orderId, reportId, token, exp)) {
      return res.status(403).json({ success: false, message: 'Invalid or expired media token' });
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const report = order.reports.id(reportId);
    if (!report || !report.fileUrl || !report.fileUrl.startsWith('/uploads/')) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const uploadsRoot = path.resolve(__dirname, '../../uploads');
    const relativePath = report.fileUrl.replace(/^\/uploads\//, '');
    const resolvedPath = path.resolve(uploadsRoot, relativePath);

    if (!resolvedPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(resolvedPath)) {
      return res.status(404).json({ success: false, message: 'Report file not found' });
    }

    return res.sendFile(resolvedPath);
  } catch (error) {
    return res.status(500).json({ success: false, message: safeErrorMessage(error) });
  }
};
