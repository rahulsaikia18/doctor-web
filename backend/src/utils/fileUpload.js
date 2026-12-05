const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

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
  "organs",
];
directories.forEach((dir) => {
  const dirPath = path.join(uploadDir, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

const ALLOWED_MIME_EXTENSIONS = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/jpg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/gif": ["gif"],
  "image/webp": ["webp"],
  "application/pdf": ["pdf"],
  "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
};

const IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
]);

function resolveFolder(req, file) {
  if (
    file.fieldname === "doctorImage" ||
    (req.originalUrl.includes("/doctors") && file.fieldname === "image")
  ) {
    return "doctors";
  }
  if (req.originalUrl.includes("/about") && file.fieldname === "images") {
    return "about";
  }
  if (file.fieldname === "prescription") {
    return "prescriptions";
  }
  if (file.fieldname === "image" && req.originalUrl.includes("/packages")) {
    return "packages";
  }
  if (file.fieldname === "image" && req.originalUrl.includes("/tests")) {
    return "tests";
  }
  if (file.fieldname === "report") {
    return "reports";
  }
  if (
    file.fieldname === "testimonialImage" ||
    (req.originalUrl.includes("/testimonials") && file.fieldname === "image")
  ) {
    return "testimonials";
  }
  if (file.fieldname === "cv") {
    return "cvs";
  }
  if (req.originalUrl.includes("/blogs") || file.fieldname === "blogImage") {
    return "blogs";
  }
  if (req.originalUrl.includes("/organs") || file.fieldname === "organImage") {
    return "organs";
  }
  return "general";
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const folder = resolveFolder(req, file);
    const dir = path.join(uploadDir, folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const allowedExts = ALLOWED_MIME_EXTENSIONS[file.mimetype];
    const safeExt = allowedExts ? `.${allowedExts[0]}` : "";
    const safeField = String(file.fieldname || "file").replace(/[^a-zA-Z0-9_-]/g, "");
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    cb(null, `${safeField}-${uniqueSuffix}${safeExt}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExts = ALLOWED_MIME_EXTENSIONS[file.mimetype];
  if (!allowedExts) {
    return cb(
      new Error("Invalid file type. Only JPEG, PNG, GIF, WebP, PDF, DOC, and DOCX are allowed."),
      false
    );
  }

  // Enforce extension matches MIME type
  const origExt = path.extname(file.originalname || "").replace(/^\./, "").toLowerCase();
  if (!origExt || !allowedExts.includes(origExt)) {
    return cb(
      new Error("File extension does not match its content type."),
      false
    );
  }

  // Enforce field-specific file type restrictions
  const folder = resolveFolder(req, file);
  if (folder === "cvs") {
    if (!["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.mimetype)) {
      return cb(new Error("Invalid CV file type. Only PDF, DOC, and DOCX are allowed."), false);
    }
  } else if (folder === "prescriptions" || folder === "reports") {
    if (!IMAGE_MIMES.has(file.mimetype) && file.mimetype !== "application/pdf") {
      return cb(new Error("Invalid file type. Only images and PDF are allowed."), false);
    }
  } else if (!IMAGE_MIMES.has(file.mimetype)) {
    return cb(new Error("Invalid image file type. Only JPEG, PNG, GIF, and WebP are allowed."), false);
  }

  cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: fileFilter,
});

module.exports = upload;
