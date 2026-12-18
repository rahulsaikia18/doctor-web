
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
const {
  escapeRegex,
  parsePagination,
  pickFields,
  sanitizeCsvCell,
  signMediaToken,
  safeErrorMessage,
} = require("../utils/queryHelpers");

exports.getHomeCollections = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;

    const homeCollections = await homeCollectionModel.find(filter)
      .populate('user', 'phoneNumber fullName email')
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

const safeParseArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === "string") {
        const trimmed = item.trim();
        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
          try {
            const parsed = JSON.parse(trimmed);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }
        return trimmed ? [trimmed] : [];
      }
      return item !== null && item !== undefined ? [item] : [];
    });
  }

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

exports.adminGetAboutContent = async (req, res) => {
  try {
    const about = await About.findOne().lean();

    if (!about) {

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

    const formattedAbout = { ...about };

    if (formattedAbout.images && formattedAbout.images.length > 0) {
      formattedAbout.images = formattedAbout.images.map((image) => {
        if (image && !image.startsWith("http")) {
          return `${req.protocol}://${req.get("host")}${image}`;
        }
        return image;
      });
    }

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

exports.adminUpdateAbout = async (req, res) => {
  try {
    const aboutData = { ...req.body };
    console.log("About update request:", aboutData);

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

    if (Array.isArray(aboutData.boardOfDirectors)) {
      aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => ({
        ...member,
        image: typeof member.image === "string" ? member.image : "",
      }));
    }

    aboutData.journey = safeParseArray(aboutData.journey);
    aboutData.whyChooseUs = safeParseArray(aboutData.whyChooseUs);
    aboutData.boardOfDirectors = safeParseArray(aboutData.boardOfDirectors);

    aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => ({
      ...member,
      image: typeof member.image === "string" ? member.image : "",
    }));

    const galleryImages = [];
    if (req.files && req.files["images"]) {
      const imageFiles = Array.isArray(req.files["images"])
        ? req.files["images"]
        : [req.files["images"]];

      imageFiles.forEach((file) => {
        galleryImages.push(`/uploads/about/${file.filename}`);
      });
    }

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

    aboutData.images = [...existingImages, ...newImages];

    if (
      aboutData.boardOfDirectors &&
      Array.isArray(aboutData.boardOfDirectors)
    ) {
      aboutData.boardOfDirectors = aboutData.boardOfDirectors.map((member) => {

        return member;
      });
    }

    if (aboutData.isActive !== undefined) {
      aboutData.isActive =
        aboutData.isActive === "true" ||
        aboutData.isActive === true ||
        aboutData.isActive === "on";
    }

    let about;
    if (existingAbout) {

      about = await About.findByIdAndUpdate(existingAbout._id, aboutData, {
        new: true,
        runValidators: true,
        context: "query",
      }).lean();
    } else {

      about = new About(aboutData);
      await about.save();
      about = about.toObject();
    }

    if (about.images && about.images.length > 0) {
      about.images = about.images.map((image) => {
        if (image && !image.startsWith("http")) {
          return `${req.protocol}://${req.get("host")}${image}`;
        }
        return image;
      });
    }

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

exports.adminDeleteImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Image URL is required",
      });
    }

    const filename = path.basename(String(imageUrl));
    if (!filename || filename === '.' || filename === '..') {
      return res.status(400).json({
        success: false,
        message: "Invalid image URL",
      });
    }
    const imagePath = `/uploads/about/${filename}`;

    const about = await About.findOne();

    if (!about) {
      return res.status(404).json({
        success: false,
        message: "About content not found",
      });
    }

    about.images = about.images.filter((img) => img !== imagePath);
    await about.save();

    const aboutRoot = path.resolve(__dirname, "../../uploads/about");
    const fullPath = path.resolve(aboutRoot, filename);
    if (fullPath.startsWith(aboutRoot + path.sep)) {
      fs.unlink(fullPath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting image file:", err);
        }
      });
    }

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

    const filter = {};

    if (search && search.trim() !== "") {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { comment: { $regex: search, $options: "i" } },
        { designation: { $regex: search, $options: "i" } },
      ];
    }

    if (rating && rating !== "all") {
      filter.rating = parseInt(rating);
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (featured === "true") {
      filter.featured = true;
    } else if (featured === "false") {
      filter.featured = false;
    }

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

    const [testimonials, total] = await Promise.all([
      Testimonial.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Testimonial.countDocuments(filter),
    ]);

    const formattedTestimonials = testimonials.map((testimonial) => {
      const testimonialObj = { ...testimonial };

      if (testimonialObj.image && !testimonialObj.image.startsWith("http")) {
        testimonialObj.image = `${req.protocol}://${req.get("host")}${testimonialObj.image}`;
      }

      return testimonialObj;
    });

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

exports.adminAddTestimonial = async (req, res) => {
  try {
    const testimonialData = { ...req.body };

    if (req.file) {
      testimonialData.image = `/uploads/testimonials/${req.file.filename}`;
    }

    if (testimonialData.rating) {
      testimonialData.rating = parseInt(testimonialData.rating);
    }

    if (testimonialData.order) {
      testimonialData.order = parseInt(testimonialData.order);
    }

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

    const testimonial = new Testimonial(testimonialData);
    await testimonial.save();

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

exports.adminUpdateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    console.log("Update request for testimonial ID:", id);
    console.log("Update data:", updateData);
    console.log("File:", req.file);

    const existingTestimonial = await Testimonial.findById(id);
    if (!existingTestimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    if (req.file) {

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

      console.log("Image field not provided, keeping existing");
      delete updateData.image;
    }

    if (updateData.rating !== undefined && updateData.rating !== "") {
      const parsedRating = parseInt(updateData.rating, 10);
      if (!Number.isNaN(parsedRating)) updateData.rating = parsedRating;
    } else {
      delete updateData.rating;
    }

    if (updateData.order !== undefined && updateData.order !== "") {
      const parsedOrder = parseInt(updateData.order, 10);
      if (!Number.isNaN(parsedOrder)) updateData.order = parsedOrder;
    } else {
      delete updateData.order;
    }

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

exports.adminDeleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    if (testimonial.image && testimonial.image.startsWith("/uploads/")) {
      const imagePath = path.join(__dirname, "../..", testimonial.image);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting testimonial image:", err);
        }
      });
    }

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

    const updateData = { ...updates };

    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    if (updateData.featured !== undefined) {
      updateData.featured =
        updateData.featured === "true" || updateData.featured === true;
    }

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

exports.addTest = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const testData = { ...req.body };

    if (req.file) {
      testData.image = `/uploads/tests/${req.file.filename}`;
    }

    if (testData.price !== undefined && testData.price !== "") {
      testData.price = parseFloat(testData.price);
    }
    if (testData.discountedPrice && testData.discountedPrice !== "") {
      testData.discountedPrice = parseFloat(testData.discountedPrice);
    } else {
      testData.discountedPrice = null;
    }
    if (testData.preparationTime !== undefined && testData.preparationTime !== "") {
      testData.preparationTime = parseInt(testData.preparationTime, 10);
    } else {
      delete testData.preparationTime;
    }
    if (testData.numberOfParameters !== undefined && testData.numberOfParameters !== "") {
      testData.numberOfParameters = parseInt(testData.numberOfParameters, 10);
    } else {
      delete testData.numberOfParameters;
    }

    testData.isActive =
      testData.isActive === "true" ||
      testData.isActive === true ||
      testData.isActive === "on";
    testData.isPopular =
      testData.isPopular === "true" ||
      testData.isPopular === true ||
      testData.isPopular === "on";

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

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Test with similar title already exists",
      });
    }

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

    const filter = {};

    if (search && search.trim() !== "") {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { sampleType: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    if (isActive === "true" || isActive === "false") {
      filter.isActive = isActive === "true";
    }

    if (isPopular === "true" || isPopular === "false") {
      filter.isPopular = isPopular === "true";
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

    const categories = await Test.distinct("category", {
      category: { $ne: null, $ne: "" },
    });

    const [tests, total] = await Promise.all([
      Test.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
      Test.countDocuments(filter),
    ]);

    const formattedTests = tests.map((test) => {
      const testObj = { ...test };

      if (testObj.image && !testObj.image.startsWith("http")) {
        testObj.image = `${req.protocol}://${req.get("host")}${testObj.image}`;
      }

      if (testObj.discountedPrice && testObj.price) {
        testObj.discountPercentage = Math.round(
          ((testObj.price - testObj.discountedPrice) / testObj.price) * 100,
        );
      } else {
        testObj.discountPercentage = 0;
      }

      return testObj;
    });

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

exports.updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    console.log("Update request for test ID:", id);
    console.log("Update data:", updateData);
    console.log("File:", req.file);

    const existingTest = await Test.findById(id);
    if (!existingTest) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    if (req.file) {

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

      console.log("Image field not provided, keeping existing");
      delete updateData.image;
    }

    if (updateData.price !== undefined && updateData.price !== "") {
      updateData.price = parseFloat(updateData.price);
    } else {
      delete updateData.price;
    }
    if (updateData.discountedPrice !== undefined) {
      if (updateData.discountedPrice && updateData.discountedPrice !== "") {
        updateData.discountedPrice = parseFloat(updateData.discountedPrice);
      } else {
        updateData.discountedPrice = null;
      }
    }
    if (updateData.preparationTime !== undefined && updateData.preparationTime !== "") {
      updateData.preparationTime = parseInt(updateData.preparationTime, 10);
    } else {
      delete updateData.preparationTime;
    }
    if (updateData.numberOfParameters !== undefined && updateData.numberOfParameters !== "") {
      updateData.numberOfParameters = parseInt(updateData.numberOfParameters, 10);
    } else {
      delete updateData.numberOfParameters;
    }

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

exports.deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    if (test.image && test.image.startsWith("/uploads/")) {
      const imagePath = path.join(__dirname, "../..", test.image);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting test image:", err);
        }
      });
    }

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

    if (test.image && !test.image.startsWith("http")) {
      test.image = `${req.protocol}://${req.get("host")}${test.image}`;
    }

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

    const updateData = { ...updates };

    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }
    if (updateData.isPopular !== undefined) {
      updateData.isPopular =
        updateData.isPopular === "true" || updateData.isPopular === true;
    }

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

exports.exportTests = async (req, res) => {
  try {
    const { format = "csv" } = req.query;

    const tests = await Test.find({}).lean();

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

      const headers = Object.keys(exportData[0] || {}).join(",");
      const rows = exportData.map((obj) =>
        Object.values(obj)
          .map((val) => sanitizeCsvCell(val))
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

exports.getUsers = async (req, res) => {
  try {
    const { role, search, status } = req.query;
    const { page, limit, skip } = parsePagination(req.query, 20, 100);

    const filter = {};

    if (role && ["user", "admin"].includes(role)) {
      filter.role = role;
    }

    if (status !== undefined) {
      filter.isActive = status === "true";
    }

    if (search && typeof search === "string" && search.trim()) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { phoneNumber: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { fullName: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password -firebaseUID -__v")
      .populate("addresses")
      .populate("members")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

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

    const userOrders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);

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
    const updateData = pickFields(req.body, [
      "fullName",
      "email",
      "phoneNumber",
      "dateOfBirth",
      "gender",
      "role",
      "isActive",
    ]);

    if (updateData.role && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only super admins can change user roles",
      });
    }

    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format",
        });
      }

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

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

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

exports.getUserStatistics = async (req, res) => {
  try {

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

exports.addDoctor = async (req, res) => {
  try {
    const doctorData = { ...req.body };

    if (req.file) {
      doctorData.image = `/uploads/doctors/${req.file.filename}`;
    }

    if (!doctorData.state || doctorData.state === '' || doctorData.state === 'null' || doctorData.state === 'undefined') {
      delete doctorData.state;
    }
    if (doctorData.isAvailable !== undefined) {
      doctorData.isAvailable = doctorData.isAvailable === 'true' || doctorData.isAvailable === true;
    }
    if (doctorData.isPopular !== undefined) {
      doctorData.isPopular = doctorData.isPopular === 'true' || doctorData.isPopular === true;
    }
    if (doctorData.rating === '') {
      delete doctorData.rating;
    }

    if (doctorData.languages !== undefined) {
      doctorData.languages = safeParseArray(doctorData.languages);
    }
    if (doctorData.cities !== undefined) {
      doctorData.cities = safeParseArray(doctorData.cities);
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

    if (!updateData.state || updateData.state === '' || updateData.state === 'null' || updateData.state === 'undefined') {
      delete updateData.state;
    }
    if (updateData.isAvailable !== undefined) {
      updateData.isAvailable = updateData.isAvailable === 'true' || updateData.isAvailable === true;
    }
    if (updateData.isPopular !== undefined) {
      updateData.isPopular = updateData.isPopular === 'true' || updateData.isPopular === true;
    }
    if (updateData.rating === '') {
      delete updateData.rating;
    }

    if (updateData.languages !== undefined) {
      updateData.languages = safeParseArray(updateData.languages);
    }
    if (updateData.cities !== undefined) {
      updateData.cities = safeParseArray(updateData.cities);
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

exports.addPackage = async (req, res) => {
  try {
    const packageData = { ...req.body };

    if (packageData.tests !== undefined) {
      packageData.tests = safeParseArray(packageData.tests);
    }

    if (packageData.benefits !== undefined) {
      packageData.benefits = safeParseArray(packageData.benefits);
    }

    if (packageData.suitableFor !== undefined) {
      packageData.suitableFor = safeParseArray(packageData.suitableFor);
    }

    if (packageData.organs !== undefined) {
      packageData.organs = safeParseArray(packageData.organs);
    }

    if (packageData.parameters !== undefined) {
      packageData.parameters = safeParseArray(packageData.parameters);
    }

    packageData.price = Number(packageData.price);
    packageData.originalPrice = Number(packageData.originalPrice || 0);
    packageData.profiles = Number(packageData.profiles || 0);
    packageData.testCount = Number(packageData.testCount || 0);
    packageData.parameterCount = Number(packageData.parameterCount || 0);

    packageData.isActive =
      packageData.isActive === "true" || packageData.isActive === true;

    packageData.isPopular =
      packageData.isPopular === "true" || packageData.isPopular === true;

    if (req.file) {
      packageData.image = `/uploads/packages/${req.file.filename}`;
    } else {
      delete packageData.image;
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

exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = { ...req.body };

    if (req.file) {
      updateData.image = `/uploads/packages/${req.file.filename}`;
    } else if (updateData.image === "") {
      updateData.image = "";
    } else {
      delete updateData.image;
    }

    if (updateData.tests !== undefined) {
      updateData.tests = safeParseArray(updateData.tests);
    }

    if (updateData.benefits !== undefined) {
      updateData.benefits = safeParseArray(updateData.benefits);
    }

    if (updateData.suitableFor !== undefined) {
      updateData.suitableFor = safeParseArray(updateData.suitableFor);
    }

    if (updateData.organs !== undefined) {
      updateData.organs = safeParseArray(updateData.organs);
    }

    if (updateData.parameters !== undefined) {
      updateData.parameters = safeParseArray(updateData.parameters);
    }

    if (updateData.price !== undefined && updateData.price !== "") {
      updateData.price = Number(updateData.price);
    } else {
      delete updateData.price;
    }
    if (updateData.originalPrice !== undefined) {
      updateData.originalPrice = Number(updateData.originalPrice || 0);
    }
    if (updateData.profiles !== undefined) {
      updateData.profiles = Number(updateData.profiles || 0);
    }
    if (updateData.testCount !== undefined) {
      updateData.testCount = Number(updateData.testCount || 0);
    }
    if (updateData.parameterCount !== undefined) {
      updateData.parameterCount = Number(updateData.parameterCount || 0);
    }

    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    if (updateData.isPopular !== undefined) {
      updateData.isPopular =
        updateData.isPopular === "true" || updateData.isPopular === true;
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

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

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

    const revenue = await Order.aggregate([
      { $match: { "payment.status": "completed" } },
      { $group: { _id: null, total: { $sum: "$finalAmount" } } },
    ]);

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

    const orderStatusChart = {
      labels: ["Completed", "Processing", "Pending", "Cancelled"],
      data: [completedOrders, processingOrders, pendingOrders, cancelledOrders],
    };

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

exports.getLatestOrderByPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.query;
    if (!phoneNumber) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    const User = require('../models/user.model');
    const user = await User.findOne({ phoneNumber });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found for this phone number' });
    }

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

exports.getReports = async (req, res) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const Order = require('../models/order.model');

    const orders = await Order.find({ 'reports.0': { $exists: true } })
      .populate('user', 'name fullName email')
      .sort({ createdAt: -1 });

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

    if (orderId) {
      const Order = require('../models/order.model');
      const order = await Order.findOne({ orderId });
      if (order) {
        report.title = title || `Report ${order.reports.length + 1}`;
        order.reports.push(report);
        await order.save();
        savedToOrder = true;
      } else if (!phoneNumber) {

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

    let twilioStatus = 'skipped';
    if (phoneNumber) {
      const whatsappService = require('../services/whatsapp.service');
      const protocol =
        req.protocol === 'http' && req.headers['x-forwarded-proto']
          ? req.headers['x-forwarded-proto']
          : req.protocol;
      const host = req.get('host');

      let mediaTargetUrl = `${protocol}://${host}${fileUrl}`;
      if (savedToOrder) {
        const OrderModel = require('../models/order.model');
        const targetOrder = orderId
          ? await OrderModel.findOne({ orderId }).select('orderId reports')
          : await OrderModel.findOne({ 'reports.fileUrl': fileUrl }).sort({ createdAt: -1 }).select('orderId reports');
        const matchedReport = targetOrder?.reports?.find((r) => r.fileUrl === fileUrl);
        if (targetOrder && matchedReport) {
          const signed = signMediaToken(targetOrder.orderId, matchedReport._id.toString(), 3600);
          if (signed) {
            mediaTargetUrl = `${protocol}://${host}/api/public/reports/media/${targetOrder.orderId}/${matchedReport._id}?token=${signed.token}&exp=${signed.exp}`;
          }
        }
      }

      const waResult = await whatsappService.sendWhatsAppMessage({
        to: phoneNumber,
        body: `Hello, here is your uploaded report: ${report.title}`,
        mediaUrl: [mediaTargetUrl],
      });
      twilioStatus = waResult.status;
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

const ALLOWED_COUPON_FIELDS = [
  'code', 'description', 'discountPercentage', 'minOrderAmount',
  'maxUses', 'validUntil', 'isActive'
];
const ALLOWED_BRANCH_FIELDS = [
  'name', 'address', 'city', 'state', 'pincode',
  'phone', 'contactNumber', 'email', 'timings', 'mapUrl', 'isActive'
];

exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (e) { res.status(500).json({ success: false, message: safeErrorMessage(e) }); }
};
exports.createCoupon = async (req, res) => {
  try {
    const coupon = new Coupon(pickFields(req.body, ALLOWED_COUPON_FIELDS));
    await coupon.save();
    res.status(201).json({ success: true, coupon, message: 'Coupon created successfully' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, ALLOWED_COUPON_FIELDS),
      { new: true, runValidators: true }
    );
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, coupon, message: 'Coupon updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (e) { res.status(500).json({ success: false, message: safeErrorMessage(e) }); }
};

exports.getBranches = async (req, res) => {
  try {
    const branches = await Branch.find().sort({ createdAt: -1 });
    res.json({ success: true, branches });
  } catch (e) { res.status(500).json({ success: false, message: safeErrorMessage(e) }); }
};
exports.createBranch = async (req, res) => {
  try {
    const branch = new Branch(pickFields(req.body, ALLOWED_BRANCH_FIELDS));
    await branch.save();
    res.status(201).json({ success: true, branch, message: 'Branch created successfully' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, ALLOWED_BRANCH_FIELDS),
      { new: true, runValidators: true }
    );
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
