// src/utils/fileUpload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directory exists
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Create specific directories
const directories = [
  "tests",
  "doctors",
  "prescriptions",
  "about",
  "packages",
  "reports",
  "testimonials",
  "cvs",
  "blogs",
  "organs"
];
directories.forEach((dir) => {
  const dirPath = path.join(uploadDir, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "general";

    // Determine folder based on fieldname and route
    if (
      file.fieldname === "doctorImage" ||
      (req.originalUrl.includes("/doctors") && file.fieldname === "image")
    ) {
      folder = "doctors";
    } else if (req.originalUrl.includes("/about") && file.fieldname === "images") {
      folder = "about";
    } else if (file.fieldname === "prescription") {
      folder = "prescriptions";
    } else if (
      file.fieldname === "image" &&
      req.originalUrl.includes("/packages")
    ) {
      folder = "packages";
    } else if (file.fieldname === "image" && req.originalUrl.includes("/tests")) {
      folder = "tests";
    } else if (file.fieldname === "report") {
      folder = "reports";
    } else if (
      file.fieldname === "testimonialImage" ||
      (req.originalUrl.includes("/testimonials") && file.fieldname === "image")
    ) {
      folder = "testimonials";
    } else if (file.fieldname === "cv") {
      folder = "cvs";
    } else if (req.originalUrl.includes("/blogs") || file.fieldname === "blogImage") {
      folder = "blogs";
    } else if (req.originalUrl.includes("/organs") || file.fieldname === "organImage") {
      folder = "organs";
    }

    const dir = path.join(uploadDir, folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname.replace(/\s+/g, "_");
    const extension = path.extname(originalName);
    const filename = file.fieldname + "-" + uniqueSuffix + extension;
    cb(null, filename);
  },
});

const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  };

  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, PNG, GIF, WebP, and PDF are allowed.",
      ),
      false,
    );
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: fileFilter,
});

module.exports = upload;
