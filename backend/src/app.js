const express = require("express");
const cors = require("cors");
const path = require("path");
const security = require("./middleware/security");
const compression = require("compression");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const userRoutes = require("./routes/user.routes");
const publicRoutes = require("./routes/public.routes");
const paymentRoutes = require("./routes/payment.routes");
const bookingRoutes = require('./routes/booking.routes');
const whatsappRoutes = require('./routes/whatsapp.routes');

const errorHandler = require("./middleware/errorHandler");
const authMiddleware = require("./middleware/auth");

const app = express();

app.set("trust proxy", 1);

app.use(security.securityHeaders);

app.use(cors(security.corsOptions));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(security.mongoSanitize);
app.use(security.xssProtection);
app.use(security.hppProtection);

app.use(security.requestLogger);
app.use(compression());
app.use(security.sessionManagement);

app.use("/api/auth", security.createRateLimiter(15 * 60 * 1000, 20));
app.use("/api", security.createRateLimiter(15 * 60 * 1000, 150));

app.use(
  ["/uploads/prescriptions", "/uploads/reports", "/uploads/cvs"],
  (req, res) => {
    res.status(403).json({
      success: false,
      message: "Direct access to private uploads is forbidden",
    });
  }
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
app.use('/api/whatsapp', whatsappRoutes);

app.use(errorHandler);

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = app;
