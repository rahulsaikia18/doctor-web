// src/controllers/admin.controller.js
const State = require("../models/state.model");
const Doctor = require("../models/doctor.model");
const Test = require("../models/test.model");
const Package = require("../models/package.model");
const Prescription = require("../models/prescription.model");
const Order = require("../models/order.model");
const User = require("../models/user.model");
const TimeSlot = require("../models/timeslot.model");
const Testimonial = require("../models/testimonial.model");
const About = require("../models/about.model");
const path = require("path");
const fs = require("fs");
const homeCollectionModel = require("../models/homeCollection.model");


// Get all home collection requests (admin only)
exports.getHomeCollections = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = {};
    if (status) filter.status = status;

    const homeCollections = await homeCollectionModel.find(filter)
      .populate('user', 'phoneNumber fullName email') // populate user details
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await homeCollectionModel.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: homeCollections.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: homeCollections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching home collection requests',
      error: error.message
    });
  }
};

// Optional: update status of a home collection request
exports.updateHomeCollectionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, assignedTo } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (notes) updateData.notes = notes;
    if (assignedTo) updateData.assignedTo = assignedTo;

    const homeCollection = await homeCollectionModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!homeCollection) {
      return res.status(404).json({
        success: false,
        message: 'Home collection request not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Home collection request updated successfully',
      data: homeCollection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating home collection request',
      error: error.message
    });
  }
};
// ==================== ADMIN CONTROLLERS ====================
// 🔥 SAFE JSON ARRAY PARSER
const safeParseArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

// Get about content (admin)
exports.adminGetAboutContent = async (req, res) => {
  try {
    const about = await About.findOne().lean();

    if (!about) {
      // Return empty structure if no about content exists
      return res.status(200).json({
        success: true,
        about: {
          title: "",
          subtitle: "",
          description: "",
          missionTitle: "",
          missionDescription: "",
          visionTitle: "",
          visionDescription: "",
          images: [],
          journey: [],
          whyChooseUs: [],
          boardOfDirectors: [],
          isActive: true,
        },
      });
    }

    // Format images with full URLs
    const formattedAbout = { ...about };

    if (formattedAbout.images && formattedAbout.images.length > 0) {
      formattedAbout.images = formattedAbout.images.map((image) => {
        if (image && !image.startsWith("http")) {
          return `${req.protocol}://${req.get("host")}${image}`;
        }
        return image;
      });
    }

    // Format board of directors images
    if (
      formattedAbout.boardOfDirectors &&
      formattedAbout.boardOfDirectors.length > 0
    ) {
      formattedAbout.boardOfDirectors = formattedAbout.boardOfDirectors.map(
        (member) => {
          if (member.image && !member.image.startsWith("http")) {
            return {
              ...member,
              image: `${req.protocol}://${req.get("host")}${member.image}`,
            };
          }
          return member;
        },
      );
    }

    res.status(200).json({
      success: true,
      about: formattedAbout,
    });
  } catch (error) {
    console.error("Error fetching about content:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching about content",
      error: error.message,
    });
  }
};

// Create or update about content
exports.adminUpdateAbout = async (req, res) => {
  try {
    const aboutData = { ...req.body };
    console.log("About update request:", aboutData);

    // Parse JSON fields if they come as strings
    if (aboutData.journey && typeof aboutData.journey === "string") {
      try {
        aboutData.journey = JSON.parse(aboutData.journey);
      } catch (error) {
        console.error("Error parsing journey:", error);
        aboutData.journey = [];
      }
    }

    if (aboutData.whyChooseUs && typeof aboutData.whyChooseUs === "string") {
      try {
        aboutData.whyChooseUs = JSON.parse(aboutData.whyChooseUs);
      } catch (error) {
        console.error("Error parsing whyChooseUs:", error);
        aboutData.whyChooseUs = [];
      }
    }
    // 🔥 SANITIZE boardOfDirectors.image
    if (Array.isArray(aboutData.boardOfDirectors)) {
      aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => ({
        ...member,
        image: typeof member.image === "string" ? member.image : "",
      }));
    }
    // ✅ FORCE correct data types BEFORE mongoose
    aboutData.journey = safeParseArray(aboutData.journey);
    aboutData.whyChooseUs = safeParseArray(aboutData.whyChooseUs);
    aboutData.boardOfDirectors = safeParseArray(aboutData.boardOfDirectors);

    // 🔥 FIX image:{} problem
    aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => ({
      ...member,
      image: typeof member.image === "string" ? member.image : "",
    }));

    // Handle gallery images upload
    const galleryImages = [];
    if (req.files && req.files["images"]) {
      const imageFiles = Array.isArray(req.files["images"])
        ? req.files["images"]
        : [req.files["images"]];

      imageFiles.forEach((file) => {
        galleryImages.push(`/uploads/about/${file.filename}`);
      });
    }

    // ================= IMAGE SAVE FIX =================
    let existingImages = [];

    const existingAbout = await About.findOne();
    if (existingAbout && Array.isArray(existingAbout.images)) {
      existingImages = existingAbout.images;
    }

    const newImages = [];

    if (req.files && req.files.images) {
      req.files.images.forEach((file) => {
        newImages.push(`/uploads/about/${file.filename}`);
      });
    }

    // ✅ MERGE OLD + NEW
    aboutData.images = [...existingImages, ...newImages];

    // Handle board member images
    if (
      aboutData.boardOfDirectors &&
      Array.isArray(aboutData.boardOfDirectors)
    ) {
      aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => {
        // For new members with images uploaded in this request
        // Note: You'll need to handle file uploads for board members separately
        // For now, we'll just accept the existing image URLs
        return member;
      });
    }

    // Parse boolean fields
    if (aboutData.isActive !== undefined) {
      aboutData.isActive =
        aboutData.isActive === "true" ||
        aboutData.isActive === true ||
        aboutData.isActive === "on";
    }

    // Check if about content exists
    // const existingAbout = await About.findOne();

    let about;
    if (existingAbout) {
      // Update existing
      about = await About.findByIdAndUpdate(existingAbout._id, aboutData, {
        new: true,
        runValidators: true,
        context: "query",
      }).lean();
    } else {
      // Create new
      about = new About(aboutData);
      await about.save();
      about = about.toObject();
    }

    // Format images with full URLs for response
    if (about.images && about.images.length > 0) {
      about.images = about.images.map((image) => {
        if (image && !image.startsWith("http")) {
          return `${req.protocol}://${req.get("host")}${image}`;
        }
        return image;
      });
    }

    // Format board of directors images
    if (about.boardOfDirectors && about.boardOfDirectors.length > 0) {
      about.boardOfDirectors = about.boardOfDirectors.map((member) => {
        if (member.image && !member.image.startsWith("http")) {
          return {
            ...member,
            image: `${req.protocol}://${req.get("host")}${member.image}`,
          };
        }
        return member;
      });
    }

    res.status(200).json({
      success: true,
      message: "About content updated successfully",
      about,
    });
  } catch (error) {
    console.error("Error updating about content:", error);

    // Clean up uploaded files if there was an error
    if (req.files && req.files["images"]) {
      const imageFiles = Array.isArray(req.files["images"])
        ? req.files["images"]
        : [req.files["images"]];

      imageFiles.forEach((file) => {
        const filePath = path.join(
          __dirname,
          "../../uploads/about",
          file.filename,
        );
        fs.unlink(filePath, (err) => {
          if (err) console.error("Error deleting uploaded file:", err);
        });
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating about content",
      error: error.message,
    });
  }
};

// Delete image from about page
exports.adminDeleteImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Image URL is required",
      });
    }

    // Extract filename from URL
    const filename = imageUrl.split("/").pop();
    const imagePath = `/uploads/about/${filename}`;

    // Find about document and remove image
    const about = await About.findOne();

    if (!about) {
      return res.status(404).json({
        success: false,
        message: "About content not found",
      });
    }

    // Remove image from array
    about.images = about.images.filter((img) => img !== imagePath);
    await about.save();

    // Delete file from server
    const fullPath = path.join(__dirname, "../..", imagePath);
    fs.unlink(fullPath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error("Error deleting image file:", err);
      }
    });

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting image",
      error: error.message,
    });
  }
};

// Toggle about page status
exports.adminToggleStatus = async (req, res) => {
  try {
    const about = await About.findOne();

    if (!about) {
      return res.status(404).json({
        success: false,
        message: "About content not found",
      });
    }

    about.isActive = !about.isActive;
    await about.save();

    res.status(200).json({
      success: true,
      message: `About page ${about.isActive ? "activated" : "deactivated"} successfully`,
      isActive: about.isActive,
    });
  } catch (error) {
    console.error("Error toggling about status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating about status",
      error: error.message,
    });
  }
};

exports.adminGetTestimonials = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      sortBy = "createdAt",
      order = "desc",
      search,
      rating,
      status,
      featured,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = {};

    // Search filter
    if (search && search.trim() !== "") {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { comment: { $regex: search, $options: "i" } },
        { designation: { $regex: search, $options: "i" } },
      ];
    }

    // Rating filter
    if (rating && rating !== "all") {
      filter.rating = parseInt(rating);
    }

    // Status filter
    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    // Featured filter
    if (featured === "true") {
      filter.featured = true;
    } else if (featured === "false") {
      filter.featured = false;
    }

    // Validate sort field
    const allowedSortFields = [
      "name",
      "rating",
      "createdAt",
      "updatedAt",
      "order",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;
    const sort = { [sortField]: sortOrder };

    // Execute queries in parallel
    const [testimonials, total] = await Promise.all([
      Testimonial.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Testimonial.countDocuments(filter),
    ]);

    // Format testimonials with full image URLs
    const formattedTestimonials = testimonials.map((testimonial) => {
      const testimonialObj = { ...testimonial };

      // Add full image URL
      if (testimonialObj.image && !testimonialObj.image.startsWith("http")) {
        testimonialObj.image = `${req.protocol}://${req.get("host")}${testimonialObj.image}`;
      }

      return testimonialObj;
    });

    // Get statistics for dashboard
    const stats = await Testimonial.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] } },
          inactive: { $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] } },
          avgRating: { $avg: "$rating" },
          fiveStar: { $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] } },
          featured: { $sum: { $cond: [{ $eq: ["$featured", true] }, 1, 0] } },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: formattedTestimonials.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      stats: stats[0] || {
        total: 0,
        active: 0,
        inactive: 0,
        avgRating: 0,
        fiveStar: 0,
        featured: 0,
      },
      testimonials: formattedTestimonials,
    });
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching testimonials",
      error: error.message,
    });
  }
};

// Get testimonial by ID (admin)
exports.adminGetTestimonialById = async (req, res) => {
  try {
    const { id } = req.params;

    const testimonial = await Testimonial.findById(id).lean();

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    // Add full image URL
    if (testimonial.image && !testimonial.image.startsWith("http")) {
      testimonial.image = `${req.protocol}://${req.get("host")}${testimonial.image}`;
    }

    res.status(200).json({
      success: true,
      testimonial,
    });
  } catch (error) {
    console.error("Error fetching testimonial:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching testimonial",
      error: error.message,
    });
  }
};

// Add new testimonial (admin)
exports.adminAddTestimonial = async (req, res) => {
  try {
    const testimonialData = { ...req.body };

    // Handle image upload
    if (req.file) {
      testimonialData.image = `/uploads/testimonials/${req.file.filename}`;
    }

    // Parse numeric fields
    if (testimonialData.rating) {
      testimonialData.rating = parseInt(testimonialData.rating);
    }

    if (testimonialData.order) {
      testimonialData.order = parseInt(testimonialData.order);
    }

    // Parse boolean fields
    testimonialData.isActive =
      testimonialData.isActive === "true" ||
      testimonialData.isActive === true ||
      testimonialData.isActive === "on";

    testimonialData.featured =
      testimonialData.featured === "true" ||
      testimonialData.featured === true ||
      testimonialData.featured === "on";

    testimonialData.verified =
      testimonialData.verified === "true" ||
      testimonialData.verified === true ||
      testimonialData.verified === "on";

    // Create new testimonial
    const testimonial = new Testimonial(testimonialData);
    await testimonial.save();

    // Add full image URL for response
    const testimonialObj = testimonial.toObject();
    if (testimonialObj.image && !testimonialObj.image.startsWith("http")) {
      testimonialObj.image = `${req.protocol}://${req.get("host")}${testimonialObj.image}`;
    }

    console.log("Testimonial added successfully:", testimonialObj);

    res.status(201).json({
      success: true,
      message: "Testimonial added successfully",
      testimonial: testimonialObj,
    });
  } catch (error) {
    console.error("Error adding testimonial:", error);

    // Clean up uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(
        __dirname,
        "../../uploads/testimonials",
        req.file.filename,
      );
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error adding testimonial",
      error: error.message,
    });
  }
};

// Update testimonial (admin)
exports.adminUpdateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    console.log("Update request for testimonial ID:", id);
    console.log("Update data:", updateData);
    console.log("File:", req.file);

    // Find existing testimonial
    const existingTestimonial = await Testimonial.findById(id);
    if (!existingTestimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    // Handle image upload - only update if new file provided
    if (req.file) {
      // Delete old image if exists
      if (
        existingTestimonial.image &&
        existingTestimonial.image.startsWith("/uploads/")
      ) {
        const oldImagePath = path.join(
          __dirname,
          "../..",
          existingTestimonial.image,
        );
        fs.unlink(oldImagePath, (err) => {
          if (err && err.code !== "ENOENT") {
            console.error("Error deleting old image:", err);
          }
        });
      }
      updateData.image = `/uploads/testimonials/${req.file.filename}`;
    } else if (updateData.image === "") {
      // Handle explicit image removal (empty string sent from frontend)
      console.log("Image removal requested");
      if (
        existingTestimonial.image &&
        existingTestimonial.image.startsWith("/uploads/")
      ) {
        const oldImagePath = path.join(
          __dirname,
          "../..",
          existingTestimonial.image,
        );
        fs.unlink(oldImagePath, (err) => {
          if (err && err.code !== "ENOENT") {
            console.error("Error deleting old image:", err);
          }
        });
      }
      updateData.image = "";
    } else if (
      updateData.image === undefined ||
      updateData.image === "undefined"
    ) {
      // If image field is not provided at all, keep existing
      console.log("Image field not provided, keeping existing");
      delete updateData.image;
    }

    // Parse numeric fields
    if (updateData.rating !== undefined) {
      updateData.rating = parseInt(updateData.rating);
    }

    if (updateData.order !== undefined) {
      updateData.order = parseInt(updateData.order);
    }

    // Parse boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" ||
        updateData.isActive === true ||
        updateData.isActive === "on";
    }

    if (updateData.featured !== undefined) {
      updateData.featured =
        updateData.featured === "true" ||
        updateData.featured === true ||
        updateData.featured === "on";
    }

    if (updateData.verified !== undefined) {
      updateData.verified =
        updateData.verified === "true" ||
        updateData.verified === true ||
        updateData.verified === "on";
    }

    // Update testimonial
    const testimonial = await Testimonial.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean();

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found after update",
      });
    }

    // Add full image URL
    if (testimonial.image && !testimonial.image.startsWith("http")) {
      testimonial.image = `${req.protocol}://${req.get("host")}${testimonial.image}`;
    }

    console.log("Testimonial updated successfully:", testimonial);

    res.status(200).json({
      success: true,
      message: "Testimonial updated successfully",
      testimonial,
    });
  } catch (error) {
    console.error("Error updating testimonial:", error);

    // Clean up uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(
        __dirname,
        "../../uploads/testimonials",
        req.file.filename,
      );
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating testimonial",
      error: error.message,
    });
  }
};

// Delete testimonial (admin)
exports.adminDeleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    // Find testimonial first to get image path
    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    // Delete associated image if exists
    if (testimonial.image && testimonial.image.startsWith("/uploads/")) {
      const imagePath = path.join(__dirname, "../..", testimonial.image);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting testimonial image:", err);
        }
      });
    }

    // Delete testimonial from database
    await Testimonial.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting testimonial:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting testimonial",
      error: error.message,
    });
  }
};

// Toggle testimonial status (admin)
exports.adminToggleTestimonialStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    // Toggle isActive status
    testimonial.isActive = !testimonial.isActive;
    await testimonial.save();

    res.status(200).json({
      success: true,
      message: `Testimonial ${testimonial.isActive ? "activated" : "deactivated"} successfully`,
      testimonial: {
        ...testimonial.toObject(),
        image:
          testimonial.image && !testimonial.image.startsWith("http")
            ? `${req.protocol}://${req.get("host")}${testimonial.image}`
            : testimonial.image,
      },
    });
  } catch (error) {
    console.error("Error toggling testimonial status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating testimonial status",
      error: error.message,
    });
  }
};

// Bulk update testimonials (admin)
exports.adminBulkUpdateTestimonials = async (req, res) => {
  try {
    const { testimonialIds, updates } = req.body;

    if (
      !testimonialIds ||
      !Array.isArray(testimonialIds) ||
      testimonialIds.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No testimonial IDs provided",
      });
    }

    if (!updates || typeof updates !== "object") {
      return res.status(400).json({
        success: false,
        message: "No updates provided",
      });
    }

    // Prepare update data
    const updateData = { ...updates };

    // Parse boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    if (updateData.featured !== undefined) {
      updateData.featured =
        updateData.featured === "true" || updateData.featured === true;
    }

    // Update multiple testimonials
    const result = await Testimonial.updateMany(
      { _id: { $in: testimonialIds } },
      updateData,
      { runValidators: true },
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} testimonials updated successfully`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error in bulk update:", error);
    res.status(500).json({
      success: false,
      message: "Error updating testimonials",
      error: error.message,
    });
  }
};
// ==================== TEST MANAGEMENT ====================

// Add new test with image upload
exports.addTest = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const testData = { ...req.body };

    // Handle image upload
    if (req.file) {
      testData.image = `/uploads/tests/${req.file.filename}`;
    }

    // Parse numeric fields
    if (testData.price) testData.price = parseFloat(testData.price);
    if (testData.discountedPrice && testData.discountedPrice !== "") {
      testData.discountedPrice = parseFloat(testData.discountedPrice);
    } else {
      testData.discountedPrice = null;
    }
    if (testData.preparationTime)
      testData.preparationTime = parseInt(testData.preparationTime);
    if (testData.numberOfParameters)
      testData.numberOfParameters = parseInt(testData.numberOfParameters);

    // Parse boolean fields
    testData.isActive =
      testData.isActive === "true" ||
      testData.isActive === true ||
      testData.isActive === "on";
    testData.isPopular =
      testData.isPopular === "true" ||
      testData.isPopular === true ||
      testData.isPopular === "on";

    // Parse JSON fields
    if (testData.parameters && testData.parameters !== "") {
      try {
        testData.parameters = JSON.parse(testData.parameters);
      } catch (error) {
        console.error("Error parsing parameters:", error);
        testData.parameters = [];
      }
    } else {
      testData.parameters = [];
    }

    if (testData.organs) {
      testData.organs = safeParseArray(testData.organs);
    }

    // Create new test
    const test = new Test(testData);
    await test.save();

    console.log("Test created successfully:", test);

    res.status(201).json({
      success: true,
      message: "Test added successfully",
      test,
    });
  } catch (error) {
    console.error("Error adding test:", error);

    // Clean up uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(
        __dirname,
        "../../uploads/tests",
        req.file.filename,
      );
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });
    }

    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Test with similar title already exists",
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error adding test",
      error: error.message,
    });
  }
};

// Get all tests with advanced filtering
exports.getTests = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      sortBy = "createdAt",
      order = "desc",
      search,
      category,
      isActive,
      isPopular,
      minPrice,
      maxPrice,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = {};

    // Search filter
    if (search && search.trim() !== "") {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { sampleType: { $regex: search, $options: "i" } },
      ];
    }

    // Category filter
    if (category && category !== "all") {
      filter.category = category;
    }

    // Status filter
    if (isActive === "true" || isActive === "false") {
      filter.isActive = isActive === "true";
    }

    // Popular filter
    if (isPopular === "true" || isPopular === "false") {
      filter.isPopular = isPopular === "true";
    }

    // Price range filter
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

    // Validate sort field
    const allowedSortFields = [
      "title",
      "price",
      "createdAt",
      "updatedAt",
      "preparationTime",
      "numberOfParameters",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;
    const sort = { [sortField]: sortOrder };

    // Get unique categories for filter dropdown
    const categories = await Test.distinct("category", {
      category: { $ne: null, $ne: "" },
    });

    // Execute queries in parallel
    const [tests, total] = await Promise.all([
      Test.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
      Test.countDocuments(filter),
    ]);

    // Format tests with full image URLs
    const formattedTests = tests.map((test) => {
      const testObj = { ...test };

      // Add full image URL if image exists
      if (testObj.image && !testObj.image.startsWith("http")) {
        testObj.image = `${req.protocol}://${req.get("host")}${testObj.image}`;
      }

      // Add discount percentage
      if (testObj.discountedPrice && testObj.price) {
        testObj.discountPercentage = Math.round(
          ((testObj.price - testObj.discountedPrice) / testObj.price) * 100,
        );
      } else {
        testObj.discountPercentage = 0;
      }

      return testObj;
    });

    // Get statistics
    const stats = await Test.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalTests: { $sum: 1 },
          avgPrice: { $avg: "$price" },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          activeTests: {
            $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] },
          },
          popularTests: {
            $sum: { $cond: [{ $eq: ["$isPopular", true] }, 1, 0] },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: formattedTests.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      stats: stats[0] || {
        totalTests: 0,
        avgPrice: 0,
        minPrice: 0,
        maxPrice: 0,
        activeTests: 0,
        popularTests: 0,
      },
      categories: categories.filter((cat) => cat).sort(),
      tests: formattedTests,
    });
  } catch (error) {
    console.error("Error fetching tests:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching tests",
      error: error.message,
    });
  }
};

// Update test with image handling
exports.updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    console.log("Update request for test ID:", id);
    console.log("Update data:", updateData);
    console.log("File:", req.file);

    // Find existing test
    const existingTest = await Test.findById(id);
    if (!existingTest) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    // Handle image upload - only update if new file provided
    if (req.file) {
      // Delete old image if exists
      if (existingTest.image && existingTest.image.startsWith("/uploads/")) {
        const oldImagePath = path.join(__dirname, "../..", existingTest.image);
        fs.unlink(oldImagePath, (err) => {
          if (err && err.code !== "ENOENT") {
            console.error("Error deleting old image:", err);
          }
        });
      }
      updateData.image = `/uploads/tests/${req.file.filename}`;
    } else if (updateData.image === "") {
      // Handle explicit image removal (empty string sent from frontend)
      console.log("Image removal requested");
      if (existingTest.image && existingTest.image.startsWith("/uploads/")) {
        const oldImagePath = path.join(__dirname, "../..", existingTest.image);
        fs.unlink(oldImagePath, (err) => {
          if (err && err.code !== "ENOENT") {
            console.error("Error deleting old image:", err);
          }
        });
      }
      updateData.image = "";
    } else if (
      updateData.image === undefined ||
      updateData.image === "undefined"
    ) {
      // If image field is not provided at all, keep existing
      console.log("Image field not provided, keeping existing");
      delete updateData.image;
    }

    // Parse numeric fields
    if (updateData.price !== undefined) {
      updateData.price = parseFloat(updateData.price);
    }
    if (updateData.discountedPrice !== undefined) {
      if (updateData.discountedPrice && updateData.discountedPrice !== "") {
        updateData.discountedPrice = parseFloat(updateData.discountedPrice);
      } else {
        updateData.discountedPrice = null;
      }
    }
    if (updateData.preparationTime !== undefined) {
      updateData.preparationTime = parseInt(updateData.preparationTime);
    }
    if (updateData.numberOfParameters !== undefined) {
      updateData.numberOfParameters = parseInt(updateData.numberOfParameters);
    }

    // Parse boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" ||
        updateData.isActive === true ||
        updateData.isActive === "on";
    }
    if (updateData.isPopular !== undefined) {
      updateData.isPopular =
        updateData.isPopular === "true" ||
        updateData.isPopular === true ||
        updateData.isPopular === "on";
    }

    // Parse JSON fields
    if (updateData.parameters !== undefined) {
      if (
        typeof updateData.parameters === "string" &&
        updateData.parameters.trim() !== ""
      ) {
        try {
          const parsed = JSON.parse(updateData.parameters);
          updateData.parameters = Array.isArray(parsed) ? parsed : [];
        } catch (err) {
          console.error("Invalid parameters JSON");
          updateData.parameters = [];
        }
      } else if (Array.isArray(updateData.parameters)) {
        // already correct
      } else {
        updateData.parameters = [];
      }
    }
    
    if (updateData.organs !== undefined) {
      updateData.organs = safeParseArray(updateData.organs);
    }

    if (updateData.title && updateData.title !== existingTest.title) {
      updateData.slug = updateData.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/--+/g, "-");
    }
    // Update test
    const test = await Test.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
      context: "query",
    }).lean();

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found after update",
      });
    }

    // Add full image URL
    if (test.image && !test.image.startsWith("http")) {
      test.image = `${req.protocol}://${req.get("host")}${test.image}`;
    }

    console.log("Test updated successfully:", test);

    res.status(200).json({
      success: true,
      message: "Test updated successfully",
      test,
    });
  } catch (error) {
    console.error("Error updating test:", error);

    // Clean up uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(
        __dirname,
        "../../uploads/tests",
        req.file.filename,
      );
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating test",
      error: error.message,
    });
  }
};

// Delete test
exports.deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    // Find test first to get image path
    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    // Delete associated image if exists
    if (test.image && test.image.startsWith("/uploads/")) {
      const imagePath = path.join(__dirname, "../..", test.image);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting test image:", err);
        }
      });
    }

    // Delete test from database
    await Test.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Test deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting test:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting test",
      error: error.message,
    });
  }
};

// Get test by ID
exports.getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findById(id).lean();

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    // Add full image URL
    if (test.image && !test.image.startsWith("http")) {
      test.image = `${req.protocol}://${req.get("host")}${test.image}`;
    }

    // Add discount percentage
    if (test.discountedPrice && test.price) {
      test.discountPercentage = Math.round(
        ((test.price - test.discountedPrice) / test.price) * 100,
      );
    } else {
      test.discountPercentage = 0;
    }

    res.status(200).json({
      success: true,
      test,
    });
  } catch (error) {
    console.error("Error fetching test:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching test",
      error: error.message,
    });
  }
};

// Bulk update tests
exports.bulkUpdateTests = async (req, res) => {
  try {
    const { testIds, updates } = req.body;

    if (!testIds || !Array.isArray(testIds) || testIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No test IDs provided",
      });
    }

    if (!updates || typeof updates !== "object") {
      return res.status(400).json({
        success: false,
        message: "No updates provided",
      });
    }

    // Prepare update data
    const updateData = { ...updates };

    // Parse boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }
    if (updateData.isPopular !== undefined) {
      updateData.isPopular =
        updateData.isPopular === "true" || updateData.isPopular === true;
    }

    // Update multiple tests
    const result = await Test.updateMany(
      { _id: { $in: testIds } },
      updateData,
      { runValidators: true },
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} tests updated successfully`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error in bulk update:", error);
    res.status(500).json({
      success: false,
      message: "Error updating tests",
      error: error.message,
    });
  }
};

// Export tests to CSV/Excel
exports.exportTests = async (req, res) => {
  try {
    const { format = "csv" } = req.query;

    const tests = await Test.find({}).lean();

    // Format tests for export
    const exportData = tests.map((test) => ({
      Title: test.title,
      Category: test.category,
      Description: test.description,
      Price: test.price,
      Discounted_Price: test.discountedPrice || "",
      Discount_Percentage:
        test.discountedPrice && test.price
          ? Math.round(((test.price - test.discountedPrice) / test.price) * 100)
          : 0,
      Preparation_Time: test.preparationTime,
      Sample_Type: test.sampleType || "",
      Report_Time: test.reportTime || "",
      Number_of_Parameters: test.numberOfParameters,
      Active: test.isActive ? "Yes" : "No",
      Popular: test.isPopular ? "Yes" : "No",
      Created_At: test.createdAt.toISOString().split("T")[0],
    }));

    if (format === "csv") {
      // Convert to CSV
      const headers = Object.keys(exportData[0] || {}).join(",");
      const rows = exportData.map((obj) =>
        Object.values(obj)
          .map(
            (val) =>
              `"${val !== null && val !== undefined ? String(val).replace(/"/g, '""') : ""}"`,
          )
          .join(","),
      );
      const csv = [headers, ...rows].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=tests_export.csv",
      );
      return res.send(csv);
    } else {
      // Return JSON
      res.status(200).json({
        success: true,
        count: exportData.length,
        data: exportData,
      });
    }
  } catch (error) {
    console.error("Error exporting tests:", error);
    res.status(500).json({
      success: false,
      message: "Error exporting tests",
      error: error.message,
    });
  }
};
// ==================== USER MANAGEMENT ====================
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};

    // Filter by role
    if (role && ["user", "admin"].includes(role)) {
      filter.role = role;
    }

    // Filter by status
    if (status !== undefined) {
      filter.isActive = status === "true";
    }

    // Search functionality
    if (search) {
      filter.$or = [
        { phoneNumber: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { fullName: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password -firebaseUID -__v")
      .populate("addresses")
      .populate("members")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get user stats
    const totalUsers = await User.countDocuments(filter);
    const totalAdmins = await User.countDocuments({ ...filter, role: "admin" });
    const totalActive = await User.countDocuments({
      ...filter,
      isActive: true,
    });
    const totalInactive = await User.countDocuments({
      ...filter,
      isActive: false,
    });

    // Get user registration trends (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const registrationTrends = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total: totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: parseInt(page),
      stats: {
        totalUsers,
        totalAdmins,
        totalActive,
        totalInactive,
        registrationTrends,
      },
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("-password -firebaseUID -__v")
      .populate("addresses")
      .populate("members");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get user's orders
    const userOrders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get user's prescriptions
    const userPrescriptions = await Prescription.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        orders: userOrders,
        prescriptions: userPrescriptions,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user details",
      error: error.message,
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Prevent role changes for non-super admins
    if (updateData.role && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only super admins can change user roles",
      });
    }

    // Validate email if provided
    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format",
        });
      }

      // Check if email already exists for another user
      const existingUser = await User.findOne({
        email: updateData.email,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -firebaseUID -__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating user",
      error: error.message,
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deleting own account
    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    // Check if user has active orders
    const activeOrders = await Order.countDocuments({
      user: id,
      status: { $in: ["pending", "confirmed", "processing"] },
    });

    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete user with active orders",
      });
    }

    // Soft delete - mark as inactive
    user.isActive = false;
    user.deactivatedAt = new Date();
    user.deactivatedBy = req.user.id;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message,
    });
  }
};

exports.activateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isActive = true;
    user.deactivatedAt = undefined;
    user.deactivatedBy = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User activated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error activating user",
      error: error.message,
    });
  }
};

// ==================== USER STATISTICS ====================
exports.getUserStatistics = async (req, res) => {
  try {
    // Total users by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
          admins: {
            $sum: { $cond: [{ $eq: ["$role", "admin"] }, 1, 0] },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Users by city (top 10)
    const cityStats = await User.aggregate([
      { $unwind: "$addresses" },
      {
        $group: {
          _id: "$addresses.city",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // User activity (last login in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: thirtyDaysAgo },
    });

    const inactiveUsers = await User.countDocuments({
      lastLogin: { $lt: thirtyDaysAgo },
    });

    res.status(200).json({
      success: true,
      statistics: {
        monthlyStats,
        cityStats,
        activeUsers,
        inactiveUsers,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user statistics",
      error: error.message,
    });
  }
};

// ==================== STATE MANAGEMENT ====================
exports.addState = async (req, res) => {
  try {
    const { name, cities } = req.body;

    const state = new State({
      name,
      cities: cities
        ? cities.map((city) => ({ name: city, isActive: true }))
        : [],
      addedBy: req.user.id,
    });

    await state.save();

    res.status(201).json({
      success: true,
      message: "State added successfully",
      state,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding state",
      error: error.message,
    });
  }
};

exports.getStates = async (req, res) => {
  try {
    const states = await State.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: states.length,
      states,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching states",
      error: error.message,
    });
  }
};

exports.updateState = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive, cities } = req.body;

    const state = await State.findById(id);

    if (!state) {
      return res.status(404).json({
        success: false,
        message: "State not found",
      });
    }

    if (name) state.name = name;
    if (isActive !== undefined) state.isActive = isActive;
    if (cities)
      state.cities = cities.map((city) => ({
        name: city,
        isActive: true,
      }));

    await state.save();

    res.status(200).json({
      success: true,
      message: "State updated successfully",
      state,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating state",
      error: error.message,
    });
  }
};

// ==================== DOCTOR MANAGEMENT ====================
exports.addDoctor = async (req, res) => {
  try {
    const doctorData = { ...req.body };

    if (req.file) {
      doctorData.image = `/uploads/doctors/${req.file.filename}`;
    }

    // Remove empty state to avoid ObjectId CastError
    if (!doctorData.state || doctorData.state === '') {
      delete doctorData.state;
    }

    // Parse JSON-stringified arrays from FormData
    if (doctorData.languages && typeof doctorData.languages === 'string') {
      try { doctorData.languages = JSON.parse(doctorData.languages); } catch { doctorData.languages = []; }
    }
    if (doctorData.cities && typeof doctorData.cities === 'string') {
      try { doctorData.cities = JSON.parse(doctorData.cities); } catch { doctorData.cities = []; }
    }

    const doctor = new Doctor(doctorData);
    await doctor.save();

    res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding doctor",
      error: error.message,
    });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching doctors",
      error: error.message,
    });
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (req.file) {
      updateData.image = `/uploads/doctors/${req.file.filename}`;
    }

    // Remove empty state to avoid ObjectId CastError
    if (!updateData.state || updateData.state === '') {
      delete updateData.state;
    }

    // Parse JSON-stringified arrays from FormData
    if (updateData.languages && typeof updateData.languages === 'string') {
      try { updateData.languages = JSON.parse(updateData.languages); } catch { updateData.languages = []; }
    }
    if (updateData.cities && typeof updateData.cities === 'string') {
      try { updateData.cities = JSON.parse(updateData.cities); } catch { updateData.cities = []; }
    }

    const doctor = await Doctor.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating doctor",
      error: error.message,
    });
  }
};

// ==================== PACKAGE MANAGEMENT ====================
exports.addPackage = async (req, res) => {
  try {
    const packageData = { ...req.body };

    // ================== PARSE JSON FIELDS ==================
    if (packageData.tests) {
      packageData.tests = JSON.parse(packageData.tests);
    }

    if (packageData.benefits) {
      packageData.benefits = JSON.parse(packageData.benefits);
    }

    if (packageData.suitableFor) {
      packageData.suitableFor = JSON.parse(packageData.suitableFor);
    }

    // ================== CAST TYPES ==================
    packageData.price = Number(packageData.price);
    packageData.originalPrice = Number(packageData.originalPrice || 0);
    packageData.profiles = Number(packageData.profiles || 0);
    packageData.testCount = Number(packageData.testCount || 0);
    packageData.parameterCount = Number(packageData.parameterCount || 0);

    packageData.isActive =
      packageData.isActive === "true" || packageData.isActive === true;

    packageData.isPopular =
      packageData.isPopular === "true" || packageData.isPopular === true;

    // ================== IMAGE ==================
    if (req.file) {
      packageData.image = `/uploads/packages/${req.file.filename}`;
    } else {
      delete packageData.image; // 🚀 prevents image: {}
    }

    const newPackage = new Package(packageData);
    await newPackage.save();

    res.status(201).json({
      success: true,
      message: "Package added successfully",
      package: newPackage,
    });
  } catch (error) {
    console.error("Add package error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding package",
      error: error.message,
    });
  }
};

exports.getPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching packages",
      error: error.message,
    });
  }
};

// exports.updatePackage = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updateData = req.body;

//     const package = await Package.findByIdAndUpdate(
//       id,
//       updateData,
//       { new: true, runValidators: true }
//     );

//     if (!package) {
//       return res.status(404).json({
//         success: false,
//         message: 'Package not found'
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: 'Package updated successfully',
//       package
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Error updating package',
//       error: error.message
//     });
//   }
// };
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = { ...req.body };

    // ================== REMOVE BAD IMAGE ==================
    if (!req.file) {
      delete updateData.image; // 🚀 THIS FIXES THE ERROR
    }

    // ================== PARSE JSON ==================
    if (updateData.tests) {
      updateData.tests = JSON.parse(updateData.tests);
    }

    if (updateData.benefits) {
      updateData.benefits = JSON.parse(updateData.benefits);
    }

    if (updateData.suitableFor) {
      updateData.suitableFor = JSON.parse(updateData.suitableFor);
    }

    // ================== CAST TYPES ==================
    updateData.price = Number(updateData.price);
    updateData.originalPrice = Number(updateData.originalPrice || 0);
    updateData.profiles = Number(updateData.profiles || 0);
    updateData.testCount = Number(updateData.testCount || 0);
    updateData.parameterCount = Number(updateData.parameterCount || 0);

    updateData.isActive =
      updateData.isActive === "true" || updateData.isActive === true;

    updateData.isPopular =
      updateData.isPopular === "true" || updateData.isPopular === true;

    // ================== IMAGE (ONLY IF FILE EXISTS) ==================
    if (req.file) {
      updateData.image = `/uploads/packages/${req.file.filename}`;
    }

    const updatedPackage = await Package.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package updated successfully",
      package: updatedPackage,
    });
  } catch (error) {
    console.error("Update package error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating package",
      error: error.message,
    });
  }
};

// ==================== PRESCRIPTION MANAGEMENT ====================
exports.getPrescriptions = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    const prescriptions = await Prescription.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "phoneNumber fullName");

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching prescriptions",
      error: error.message,
    });
  }
};

exports.updatePrescriptionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const prescription = await Prescription.findById(id);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    prescription.status = status;
    if (notes) prescription.notes = notes;

    if (status === "viewed") {
      prescription.viewedBy = req.user.id;
      prescription.viewedAt = new Date();
    }

    await prescription.save();

    res.status(200).json({
      success: true,
      message: "Prescription updated successfully",
      prescription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating prescription",
      error: error.message,
    });
  }
};

// ==================== ORDER MANAGEMENT ====================
exports.getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    const skip = (page - 1) * limit;

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate("user", "phoneNumber fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const [total, pendingOrders, successfulPaymentStats] = await Promise.all([
      Order.countDocuments(filter),
      Order.countDocuments({ ...filter, status: "pending" }),
      Order.aggregate([
        { $match: { ...filter, "payment.status": "completed" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$finalAmount" },
            successfulPayments: { $sum: 1 },
          },
        },
      ]),
    ]);

    const paymentStats = successfulPaymentStats[0] || {
      totalRevenue: 0,
      successfulPayments: 0,
    };

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      stats: {
        pendingOrders,
        totalRevenue: paymentStats.totalRevenue,
        successfulPayments: paymentStats.successfulPayments,
      },
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching orders",
      error: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating order status",
      error: error.message,
    });
  }
};

// ==================== DASHBOARD STATISTICS ====================
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // ── Core counts ──────────────────────────────────────────────
    const [
      totalUsers,
      totalOrders,
      totalPrescriptions,
      todayOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      processingOrders,
      totalDoctors,
      totalTests,
      totalPackages,
    ] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Prescription.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: "pending" }),
      Order.countDocuments({ status: "completed" }),
      Order.countDocuments({ status: "cancelled" }),
      Order.countDocuments({ status: "processing" }),
      Doctor.countDocuments(),
      Test.countDocuments(),
      Package.countDocuments(),
    ]);

    // ── Total revenue (completed payments) ───────────────────────
    const revenue = await Order.aggregate([
      { $match: { "payment.status": "completed" } },
      { $group: { _id: null, total: { $sum: "$finalAmount" } } },
    ]);

    // ── Revenue last 7 days ──────────────────────────────────────
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const revenueByDay = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          "payment.status": "completed",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$finalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in missing days with 0
    const revenueChartLabels = [];
    const revenueChartData = [];
    const ordersChartData = [];
    const dayMap = {};
    revenueByDay.forEach((d) => { dayMap[d._id] = d; });

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
      revenueChartLabels.push(label);
      revenueChartData.push(dayMap[key]?.revenue || 0);
      ordersChartData.push(dayMap[key]?.orders || 0);
    }

    // ── Order status distribution ────────────────────────────────
    const orderStatusChart = {
      labels: ["Completed", "Processing", "Pending", "Cancelled"],
      data: [completedOrders, processingOrders, pendingOrders, cancelledOrders],
    };

    // ── Top 5 tests by order count ───────────────────────────────
    const topTestsRaw = await Order.aggregate([
      { $unwind: "$items" },
      { $match: { "items.itemType": "test" } },
      {
        $group: {
          _id: "$items.itemId",
          name: { $first: "$items.name" },
          count: { $sum: "$items.quantity" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const topTestsChart = {
      labels: topTestsRaw.map((t) => t.name || "Unknown"),
      data: topTestsRaw.map((t) => t.count),
    };

    // ── Recent orders ────────────────────────────────────────────
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "phoneNumber fullName")
      .lean();

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalPrescriptions,
        todayOrders,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        processingOrders,
        totalDoctors,
        totalTests,
        totalPackages,
        totalRevenue: revenue[0]?.total || 0,
      },
      charts: {
        revenue: {
          labels: revenueChartLabels,
          revenue: revenueChartData,
          orders: ordersChartData,
        },
        orderStatus: orderStatusChart,
        topTests: topTestsChart,
      },
      recentOrders: recentOrders.map((o) => ({
        id: o._id,
        orderId: o.orderId,
        user: o.user?.phoneNumber || o.customerInfo?.phone || "Guest",
        amount: o.finalAmount || 0,
        status: o.status,
        date: o.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard stats",
      error: error.message,
    });
  }
};


// ==================== ORDER MANAGEMENT ====================
exports.getLatestOrderByPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.query;
    if (!phoneNumber) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }
    
    // Find user by phone number
    const User = require('../models/user.model');
    const user = await User.findOne({ phoneNumber });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found for this phone number' });
    }

    // Find latest order for this user
    const Order = require('../models/order.model');
    const latestOrder = await Order.findOne({ user: user._id }).sort({ createdAt: -1 });
    
    if (!latestOrder) {
      return res.status(404).json({ success: false, message: 'No orders found for this user' });
    }

    res.status(200).json({ success: true, orderId: latestOrder.orderId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching latest order', error: error.message });
  }
};

// ==================== REPORT UPLOAD ====================
// Get all reports from orders
exports.getReports = async (req, res) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const Order = require('../models/order.model');
    
    // Find all orders that have at least one report
    const orders = await Order.find({ 'reports.0': { $exists: true } })
      .populate('user', 'name fullName email')
      .sort({ createdAt: -1 });

    // Flatten reports
    const allReports = [];
    orders.forEach(order => {
      if (order.reports && order.reports.length > 0) {
        order.reports.forEach(report => {
          allReports.push({
            ...report.toObject(),
            orderId: order.orderId,
            patientName: order.user?.fullName || order.user?.name || 'Unknown',
            orderDate: order.createdAt
          });
        });
      }
    });

    // Pagination for reports
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = allReports.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      count: paginatedReports.length,
      total: allReports.length,
      totalPages: Math.ceil(allReports.length / limit),
      currentPage: parseInt(page),
      reports: paginatedReports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message
    });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const { orderId, reportId } = req.params;
    const Order = require('../models/order.model');
    
    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const reportIndex = order.reports.findIndex(r => r._id.toString() === reportId);
    if (reportIndex === -1) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Optionally delete the physical file here if needed (using fs.unlink)
    // For now, we just remove the reference from the order array
    order.reports.splice(reportIndex, 1);
    await order.save();

    res.status(200).json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting report',
      error: error.message
    });
  }
};

exports.uploadReport = async (req, res) => {
  try {
    const { orderId, title, description, phoneNumber } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Report file is required",
      });
    }

    const fileUrl = `/uploads/reports/${req.file.filename}`;
    let report = {
      title: title || `Report`,
      fileUrl,
      uploadedAt: new Date(),
      uploadedBy: req.user.id,
      description,
    };

    let savedToOrder = false;

    // Save to order if orderId is provided
    if (orderId) {
      const Order = require('../models/order.model');
      const order = await Order.findOne({ orderId });
      if (order) {
        report.title = title || `Report ${order.reports.length + 1}`;
        order.reports.push(report);
        await order.save();
        savedToOrder = true;
      } else if (!phoneNumber) {
        // If orderId was given but invalid, and no phoneNumber is present
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }
    } else if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "Either Order ID or Phone Number is required",
      });
    }

    // Try finding an order by phoneNumber if orderId was missing/invalid
    if (!savedToOrder && phoneNumber) {
      const User = require('../models/user.model');
      const Order = require('../models/order.model');
      
      let user = await User.findOne({ phoneNumber });
      if (!user) {
        user = new User({ phoneNumber, fullName: 'Guest User' });
        await user.save();
      }

      let order = await Order.findOne({ user: user._id }).sort({ createdAt: -1 });
      if (!order) {
        const generateOrderId = () => {
          const timestamp = Date.now().toString();
          const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
          return `ORD${timestamp}${random}`;
        };
        
        order = new Order({
          orderId: generateOrderId(),
          user: user._id,
          totalAmount: 0,
          finalAmount: 0,
          status: 'completed',
          items: []
        });
      }

      report.title = title || `Report ${order.reports.length + 1}`;
      order.reports.push(report);
      await order.save();
      savedToOrder = true;
    }

    // Send WhatsApp Message via Twilio if phone number is provided
    let twilioStatus = 'skipped';
    if (phoneNumber) {
      try {
        const twilio = require('twilio');
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
        
        if (accountSid && authToken) {
          const client = twilio(accountSid, authToken);
          // Format phone number to E.164 (Assuming India +91 if 10 digits)
          let formattedPhone = phoneNumber.replace(/[^0-9+]/g, '');
          if (formattedPhone.length === 10) formattedPhone = '+91' + formattedPhone;
          if (!formattedPhone.startsWith('+')) formattedPhone = '+' + formattedPhone;
          
          // Full media URL (e.g., https://yourdomain.com/uploads/reports/...)
          // Fallback to a placeholder if host is not perfectly resolved (for dev)
          const protocol = req.protocol === 'http' && req.headers['x-forwarded-proto'] ? req.headers['x-forwarded-proto'] : req.protocol;
          const host = req.get('host');
          const fullMediaUrl = `${protocol}://${host}${fileUrl}`;

          await client.messages.create({
            from: fromNumber.startsWith('whatsapp:') ? fromNumber : `whatsapp:${fromNumber}`,
            to: `whatsapp:${formattedPhone}`,
            body: `Hello, here is your uploaded report: ${report.title}`,
            mediaUrl: [fullMediaUrl]
          });
          twilioStatus = 'sent';
        } else {
          twilioStatus = 'missing_credentials';
          console.warn('Twilio credentials missing in .env');
        }
      } catch (twError) {
        console.error('Twilio Error:', twError);
        twilioStatus = 'failed';
      }
    }

    res.status(201).json({
      success: true,
      message: "Report uploaded successfully",
      report,
      savedToOrder,
      twilioStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error uploading report",
      error: error.message,
    });
  }
};

// ==================== TIME SLOT MANAGEMENT ====================
exports.addTimeSlot = async (req, res) => {
  try {
    const { date, slotType, startTime, endTime, maxBookings } = req.body;

    const timeSlot = new TimeSlot({
      date,
      slotType,
      startTime,
      endTime,
      maxBookings: maxBookings || 10,
    });

    await timeSlot.save();

    res.status(201).json({
      success: true,
      message: "Time slot added successfully",
      timeSlot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding time slot",
      error: error.message,
    });
  }
};

exports.getTimeSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { isAvailable: true };

    if (date) {
      filter.date = new Date(date);
    }

    const timeSlots = await TimeSlot.find(filter).sort({
      date: 1,
      startTime: 1,
    });

    res.status(200).json({
      success: true,
      count: timeSlots.length,
      timeSlots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching time slots",
      error: error.message,
    });
  }
};

const Coupon = require('../models/coupon.model');
const Branch = require('../models/branch.model');

// ========== COUPON MANAGEMENT ==========
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.createCoupon = async (req, res) => {
  try {
    const coupon = new Coupon(req.body);
    await coupon.save();
    res.status(201).json({ success: true, coupon, message: 'Coupon created successfully' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, coupon, message: 'Coupon updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
// ========== BRANCH MANAGEMENT ==========
exports.getBranches = async (req, res) => {
  try {
    const branches = await Branch.find().sort({ createdAt: -1 });
    res.json({ success: true, branches });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.createBranch = async (req, res) => {
  try {
    const branch = new Branch(req.body);
    await branch.save();
    res.status(201).json({ success: true, branch, message: 'Branch created successfully' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    res.json({ success: true, branch, message: 'Branch updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteBranch = async (req, res) => {
  try {
    await Branch.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Branch deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
