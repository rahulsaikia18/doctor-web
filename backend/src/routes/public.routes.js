
const express = require("express");
const router = express.Router();
const publicController = require("../controllers/public.controller");
const jobController = require("../controllers/job.controller");
const blogController = require("../controllers/blog.controller");
const organController = require("../controllers/organ.controller");
const upload = require("../utils/fileUpload");
const security = require("../middleware/security");

const publicWriteLimiter = security.createRateLimiter(15 * 60 * 1000, 30);

router.get("/states", publicController.getStates);
router.get("/cities/:stateId", publicController.getCities);

router.get("/search", publicController.search);

router.get("/doctors", publicController.getDoctors);
router.get("/doctors/:id", publicController.getDoctorById);

router.get("/tests/popular", publicController.getPopularTests);

router.get('/organs', organController.getAllOrgansPublic);

router.get("/tests/all", publicController.getAllTests);

router.get("/tests/:id", publicController.getTestById);

router.get("/packages", publicController.getPackages);
router.get("/packages/popular", publicController.getPopularPackages);
router.get("/packages/:id", publicController.getPackageById);

router.get('/testimonials', publicController.getAllTestimonials);
router.post('/testimonials', publicWriteLimiter, publicController.createTestimonial);

router.get("/about", publicController.getAboutContent);

router.get("/branches", publicController.getBranches);

router.post(
  "/prescriptions",
  publicWriteLimiter,
  upload.single("prescription"),
  publicController.uploadPrescription,
);

router.get('/about', publicController.getAboutContent);

router.post("/home-collection", publicWriteLimiter, publicController.submitHomeCollection);

router.get("/privacy-policy", publicController.getPrivacyPolicy);
router.get("/terms", publicController.getTerms);
router.get("/disclaimer", publicController.getDisclaimer);

router.post('/coupons/validate', publicWriteLimiter, publicController.validateCoupon);

router.get("/jobs", jobController.getAllJobs);
router.post("/jobs/apply", publicWriteLimiter, upload.single("cv"), jobController.applyForJob);

router.get("/reports/media/:orderId/:reportId", publicController.downloadSignedReportMedia);

router.get("/blogs", blogController.getAllBlogs);
router.get("/blogs/:id", blogController.getBlogById);

const settingController = require('../controllers/setting.controller');
router.get('/settings', settingController.getSettings);

module.exports = router;
