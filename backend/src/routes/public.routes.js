// src/routes/public.routes.js
const express = require("express");
const router = express.Router();
const publicController = require("../controllers/public.controller");
const jobController = require("../controllers/job.controller");
const blogController = require("../controllers/blog.controller");
const organController = require("../controllers/organ.controller");
const upload = require("../utils/fileUpload");

// States and Cities
router.get("/states", publicController.getStates);
router.get("/cities/:stateId", publicController.getCities);

// Search
router.get("/search", publicController.search);

// Doctors
router.get("/doctors", publicController.getDoctors);
router.get("/doctors/:id", publicController.getDoctorById);

// Tests
// router.get('/tests', publicController.getTests);
// router.get('/tests/:id', publicController.getTestById);
router.get("/tests/popular", publicController.getPopularTests);

// Organs
router.get('/organs', organController.getAllOrgansPublic);

// Get all tests with filters (for Test.jsx page)
router.get("/tests/all", publicController.getAllTests);

// Get test by ID or slug
router.get("/tests/:id", publicController.getTestById);

// Packages
router.get("/packages", publicController.getPackages);
router.get("/packages/popular", publicController.getPopularPackages);
router.get("/packages/:id", publicController.getPackageById);

// Testimonials
router.get('/testimonials', publicController.getAllTestimonials);
router.post('/testimonials', publicController.createTestimonial);

// About Page
router.get("/about", publicController.getAboutContent);

// Branches
router.get("/branches", publicController.getBranches);

// Upload Prescription
router.post(
  "/prescriptions",
  upload.single("prescription"),
  publicController.uploadPrescription,
);
// About Page
router.get('/about', publicController.getAboutContent);

// Home Collection Request
router.post("/home-collection", publicController.submitHomeCollection);

// Legal Pages
router.get("/privacy-policy", publicController.getPrivacyPolicy);
router.get("/terms", publicController.getTerms);
router.get("/disclaimer", publicController.getDisclaimer);

// Coupon validation (public)
router.post('/coupons/validate', publicController.validateCoupon);

// Careers
router.get("/jobs", jobController.getAllJobs);
router.post("/jobs/apply", upload.single("cv"), jobController.applyForJob);

// Blogs
router.get("/blogs", blogController.getAllBlogs);
router.get("/blogs/:id", blogController.getBlogById);

// Settings
const settingController = require('../controllers/setting.controller');
router.get('/settings', settingController.getSettings);

module.exports = router;
