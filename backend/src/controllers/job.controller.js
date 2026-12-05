const Job = require('../models/job.model');
const JobApplication = require('../models/jobApplication.model');
const { pickFields } = require('../utils/queryHelpers');

const ALLOWED_JOB_FIELDS = [
  'title', 'department', 'location', 'type', 'experience',
  'salary', 'description', 'requirements', 'responsibilities', 'isActive', 'postedOn'
];
const ALLOWED_APPLICATION_FIELDS = ['jobId', 'fullName', 'email', 'phone', 'experience', 'coverLetter', 'currentLocation'];

exports.createJob = async (req, res) => {
  try {
    const job = new Job(pickFields(req.body, ALLOWED_JOB_FIELDS));
    await job.save();
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllJobsAdmin = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, ALLOWED_JOB_FIELDS),
      {
        new: true,
        runValidators: true
      }
    );
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find().populate('jobId', 'title').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ postedOn: -1 });
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.applyForJob = async (req, res) => {
  try {
    const applicationData = pickFields(req.body, ALLOWED_APPLICATION_FIELDS);

    if (req.file) {
      applicationData.cvUrl = `/uploads/cvs/${req.file.filename}`;
    }

    const application = new JobApplication(applicationData);
    await application.save();

    res.status(201).json({ success: true, data: application, message: 'Application submitted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
