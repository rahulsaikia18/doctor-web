const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const path = require("path");
const security = require("./middleware/security");
const compression = require("compression");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const userRoutes = require("./routes/user.routes");
const publicRoutes = require("./routes/public.routes");
const paymentRoutes = require("./routes/payment.routes");
const bookingRoutes = require('./routes/booking.routes');

const errorHandler = require("./middleware/errorHandler");
const authMiddleware = require("./middleware/auth");

const app = express();

app.set("trust proxy", 1);

app.use(security.securityHeaders);

app.use(cors(security.corsOptions));

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(mongoSanitize());
app.use(xss());

app.use(security.mongoSanitize);

app.use(security.xssProtection);

app.use(security.hppProtection);

app.use(security.requestLogger);

app.use(compression());

app.use(security.sessionManagement);

app.use("/api", security.createRateLimiter());

app.use("/api/auth", security.createRateLimiter(15 * 60 * 1000, 10));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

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

app.use(errorHandler);

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

module.exports = app;
