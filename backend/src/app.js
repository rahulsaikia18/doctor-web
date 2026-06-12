const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const path = require("path");
const security = require("./middleware/security");
const compression = require("compression");


// Import routes
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const userRoutes = require("./routes/user.routes");
const publicRoutes = require("./routes/public.routes");
const paymentRoutes = require("./routes/payment.routes");
const bookingRoutes = require('./routes/booking.routes');

// Import middleware
const errorHandler = require("./middleware/errorHandler");
const authMiddleware = require("./middleware/auth");

const app = express();

// Trust reverse proxy (e.g., when deploying behind Nginx or AWS ELB)
app.set("trust proxy", 1);

// ==================== SECURITY MIDDLEWARE ====================

// Set security HTTP headers
app.use(security.securityHeaders);

// Enable CORS
app.use(cors(security.corsOptions));

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(mongoSanitize());
app.use(xss());
// Data sanitization against NoSQL query injection
app.use(security.mongoSanitize);

// Data sanitization against XSS
app.use(security.xssProtection);

// Prevent parameter pollution
app.use(security.hppProtection);

// Request logging
app.use(security.requestLogger);

// Compression
app.use(compression());

// Session management
app.use(security.sessionManagement);

// ==================== RATE LIMITING ====================

// Global rate limiting
app.use("/api", security.createRateLimiter());

// Stricter rate limiting for auth routes
app.use("/api/auth", security.createRateLimiter(15 * 60 * 1000, 10));
// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

// Body parser
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);

// Static files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use(
  "/api/admin",
  authMiddleware.protect,
  authMiddleware.authorize("admin"),
  adminRoutes,
);
app.use("/api/user", authMiddleware.protect, userRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/payment", authMiddleware.protect, paymentRoutes);
app.use('/api/booking', bookingRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

module.exports = app;
