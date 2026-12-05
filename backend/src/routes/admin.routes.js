
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const jobController = require('../controllers/job.controller');
const blogController = require('../controllers/blog.controller');
const organController = require('../controllers/organ.controller');
const upload = require('../utils/fileUpload');

router.get('/organs', organController.getAllOrgansAdmin);
router.post('/organs', upload.single('image'), organController.addOrgan);
router.put('/organs/:id', upload.single('image'), organController.updateOrgan);
router.delete('/organs/:id', organController.deleteOrgan);

router.get('/users', adminController.getUsers);
router.get('/users/statistics', adminController.getUserStatistics);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.put('/users/:id/activate', adminController.activateUser);

router.get('/home-collections', adminController.getHomeCollections);
router.put('/home-collections/:id', adminController.updateHomeCollectionStatus);

router.post('/states', adminController.addState);
router.get('/states', adminController.getStates);
router.put('/states/:id', adminController.updateState);

router.post('/doctors', upload.single('doctorImage'), adminController.addDoctor);
router.get('/doctors', adminController.getDoctors);
router.put('/doctors/:id', upload.single('doctorImage'), adminController.updateDoctor);

router.post('/tests',
  upload.single('image'),
  adminController.addTest
);

router.get('/tests',
  adminController.getTests
);

router.put('/tests/bulk/update',
  adminController.bulkUpdateTests
);

router.get('/tests/export',
  adminController.exportTests
);

router.get('/tests/:id',
  adminController.getTestById
);

router.put('/tests/:id',
  upload.single('image'),
  adminController.updateTest
);

router.delete('/tests/:id',
  adminController.deleteTest
);

router.get('/about', adminController.adminGetAboutContent);
router.put('/about', upload.fields([
  { name: 'images', maxCount: 10 }
]), adminController.adminUpdateAbout);
router.delete('/about/images', adminController.adminDeleteImage);
router.patch('/about/status', adminController.adminToggleStatus);

router.get('/testimonials', adminController.adminGetTestimonials);
router.get('/testimonials/:id', adminController.adminGetTestimonialById);
router.post('/testimonials', upload.single('image'), adminController.adminAddTestimonial);
router.put('/testimonials/:id', upload.single('image'), adminController.adminUpdateTestimonial);
router.delete('/testimonials/:id', adminController.adminDeleteTestimonial);
router.patch('/testimonials/:id/status', adminController.adminToggleTestimonialStatus);
router.put('/testimonials/bulk/update', adminController.adminBulkUpdateTestimonials);

router.post(
  '/packages',
  upload.single('image'),
  adminController.addPackage
);

router.put(
  '/packages/:id',
  upload.single('image'),
  adminController.updatePackage
);

router.get('/packages', adminController.getPackages);

router.get('/prescriptions', adminController.getPrescriptions);
router.put('/prescriptions/:id', adminController.updatePrescriptionStatus);

router.get('/orders/latest-by-phone', adminController.getLatestOrderByPhone);
router.get('/orders', adminController.getOrders);
router.put('/orders/:id', adminController.updateOrderStatus);

router.post('/timeslots', adminController.addTimeSlot);
router.get('/timeslots', adminController.getTimeSlots);

router.get('/dashboard', adminController.getDashboardStats);

router.get('/reports', adminController.getReports);
router.post('/reports/upload', upload.single('report'), adminController.uploadReport);
router.delete('/reports/:orderId/:reportId', adminController.deleteReport);

router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);
router.put('/coupons/:id', adminController.updateCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

router.get('/branches', adminController.getBranches);
router.post('/branches', adminController.createBranch);
router.put('/branches/:id', adminController.updateBranch);
router.delete('/branches/:id', adminController.deleteBranch);

router.post('/jobs', jobController.createJob);
router.get('/jobs', jobController.getAllJobsAdmin);
router.put('/jobs/:id', jobController.updateJob);
router.delete('/jobs/:id', jobController.deleteJob);
router.get('/job-applications', jobController.getAllApplications);

router.post('/blogs', upload.single('blogImage'), blogController.createBlog);
router.get('/blogs', blogController.getAllBlogsAdmin);
router.put('/blogs/:id', upload.single('blogImage'), blogController.updateBlog);
router.delete('/blogs/:id', blogController.deleteBlog);

const settingController = require('../controllers/setting.controller');
router.get('/settings', settingController.getSettings);
router.put('/settings', settingController.updateSetting);
router.put('/settings/multiple', settingController.updateMultipleSettings);

module.exports = router;