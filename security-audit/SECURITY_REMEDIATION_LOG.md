# Security Remediation Log

This log records every security fix implemented during the audit, including the original weakness, exact files modified, remediation details, and verification results.

---

### REM-01 (CRIT-01): Server-Side Authoritative Pricing in `createOrder`
- **Original Problem:** `createOrder` accepted `item.price` directly from `req.body`, allowing a malicious client to submit `price: 1` for any diagnostic test or package.
- **Original Implementation:** `backend/src/controllers/payment.controller.js` parsed `Number(String(item.price || 0)...)` from `req.body.items`.
- **Why Weak:** Client-controlled pricing enables arbitrary payment bypass.
- **File Modified:** `backend/src/controllers/payment.controller.js`
- **Changes Implemented:** Validated `itemId` as a valid MongoDB `ObjectId`, queried `Test`, `Package`, or `Doctor` from MongoDB (`isActive: true` / `isAvailable: true`), computed `price` and `name` exclusively from DB records, and bounded `quantity` (`1..50`).
- **Verification:** `paymentController.createOrder ignores client-supplied price and uses DB price` in `backend/tests/security.test.js` — **PASS**.

### REM-02 (CRIT-02): Payment Order-Swap & Replay Prevention
- **Original Problem:** `verifyPayment` queried `Order.findOne({ orderId, user: req.user.id })` without verifying `payment.razorpayOrderId === razorpayOrderId`; `confirmBooking` used `$or: [{ internalOrderId: orderId }, { razorpayOrderId }]`.
- **Why Weak:** An attacker could pay a cheap Order B and submit Order A's `orderId` with Order B's valid Razorpay signature to mark Order A as paid.
- **Files Modified:** `backend/src/controllers/payment.controller.js`, `backend/src/controllers/booking.controller.js`
- **Changes Implemented:** Required exact match on both `user: req.user.id` and `razorpayOrderId` (plus `internalOrderId` when provided, removing `$or`), and rejected already-completed payments.
- **Verification:** `paymentController.verifyPayment rejects mismatched razorpayOrderId` & `bookingController.confirmBooking requires both internalOrderId and razorpayOrderId` — **PASS**.

### REM-03 (HIGH-01): Protect Private Medical Uploads (`/uploads/prescriptions`, `/reports`, `/cvs`)
- **Original Problem:** `express.static` served the entire `/uploads` directory publicly without authentication.
- **Why Weak:** Anyone could access patient prescriptions, diagnostic reports, and applicant CVs.
- **Files Modified:** `backend/src/app.js`, `backend/src/utils/queryHelpers.js`, `backend/src/controllers/public.controller.js`, `backend/src/routes/public.routes.js`, `backend/src/controllers/admin.controller.js`
- **Changes Implemented:** Blocked direct static access to `/uploads/prescriptions`, `/uploads/reports`, and `/uploads/cvs` with HTTP `403`. Added HMAC-SHA256 short-lived signed media tokens (`signMediaToken` / `verifyMediaToken`) and `/api/public/reports/media/:orderId/:reportId` so Twilio WhatsApp report delivery continues working securely.
- **Verification:** `Private upload directories return 403` & `Signed media token validates and rejects tampered/expired tokens` — **PASS**.

### REM-04 (HIGH-02): Strict File Upload Validation
- **Original Problem:** `fileUpload.js` trusted client `Content-Type` (`file.mimetype`) and retained `path.extname(file.originalname)`.
- **Why Weak:** Mismatched extensions (e.g. `.html` with `image/jpeg`) or non-image files on image endpoints could be uploaded.
- **File Modified:** `backend/src/utils/fileUpload.js`
- **Changes Implemented:** Enforced extension-to-MIME matching, derived saved extension from validated MIME allowlist, generated cryptographically random filenames (`crypto.randomBytes(8)`), and restricted CVs (`pdf/doc/docx`), prescriptions/reports (`images/pdf`), and other endpoints (`images` only).
- **Verification:** Verified via code inspection and module load in test suite — **PASS**.

### REM-05 (HIGH-03): Constant-Time Signature & API Key Verification
- **Original Problem:** `razorpayService.verifySignature` used `===`; `security.apiKeyAuth` used `!==`, accepted `req.query.apiKey`, and did not fail closed if `API_KEY` was unset.
- **Files Modified:** `backend/src/services/razorpay.service.js`, `backend/src/middleware/security.js`
- **Changes Implemented:** Replaced string comparisons with `crypto.timingSafeEqual` (with length check), removed `req.query.apiKey` support, and returned `503` when `process.env.API_KEY` is unconfigured.
- **Verification:** `razorpayService.verifySignature` & `apiKeyAuth fails closed` tests — **PASS**.

### REM-06 (HIGH-04): Security Middleware Hardening (`security.js`, `auth.js`, `app.js`)
- **Original Problem:** `bruteForceProtection` was a no-op; `app.js` called `helmet()` twice; `corsOptions` hardcoded `yourdomain.com` and allowed all origins in dev; `auditLog` mutated `req.body` and logged `responseBody`.
- **Files Modified:** `backend/src/middleware/security.js`, `backend/src/middleware/auth.js`, `backend/src/app.js`, `backend/src/routes/auth.routes.js`
- **Changes Implemented:** Implemented real `rateLimit` in `bruteForceProtection` and mounted it on `/api/auth/verify-otp` and public write routes; consolidated `helmet`; restricted `corsOptions` to `CORS_ORIGIN` (+ localhost in non-prod); cloned `req.body` in `auditLog` before redacting sensitive keys and stopped logging `responseBody`; added `JWT_SECRET` and `passwordChangedAt` checks in `auth.js` and removed role echo in 403.
- **Verification:** `Unauthorized API access`, `Invalid and expired JWTs`, `Non-admin user receives 403`, `CORS rejects unauthorized origins` — **PASS**.

### REM-07 (HIGH-05, HIGH-06, MED-01, MED-02, MED-03): Query Helpers, Mass Assignment, ReDoS, CSV Injection & Error Handling
- **Files Modified:** `backend/src/utils/queryHelpers.js` (new), `backend/src/middleware/errorHandler.js`, `backend/src/controllers/auth.controller.js`, `user.controller.js`, `public.controller.js`, `admin.controller.js`, `blog.controller.js`, `job.controller.js`, `payment.controller.js`
- **Changes Implemented:**
  - Added `escapeRegex`, `parsePagination`, `pickFields`, `sanitizeCsvCell`, `safeErrorMessage`.
  - Replaced unescaped `$regex` / `new RegExp` with `escapeRegex` in `public.controller.js` and `admin.controller.js`.
  - Bounded `page` and `limit` across controllers.
  - Replaced `req.body` spreads/iterations with `pickFields` allowlists.
  - Neutralized CSV formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) in `exportTests`.
  - Made coupon `usedCount` increment atomic in `payment.controller.js`.
  - Hid internal 500 error details in production in `errorHandler.js` and `auth.controller.js`.
- **Verification:** `Query helpers neutralize ReDoS, unbounded pagination, mass assignment, and CSV injection` & `errorHandler hides internal 500 error details in production` — **PASS**.

### REM-08 (MED-04, MED-05, LOW-02): Frontend Route Guard, DOM XSS & Metadata Hardening
- **Files Modified:** `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/App.jsx`, `frontend/src/admin/AdminPages/AdminContentAbout.jsx`, `frontend/src/admin/AdminPages/DoctorManagement.jsx`, `frontend/index.html`, `frontend/.gitignore`
- **Changes Implemented:** Added `requiredRole` support to `ProtectedRoute` and wrapped `/admin/*` routes in `<ProtectedRoute requiredRole="admin">`; replaced `innerHTML` image error fallbacks with `document.createElement` + `textContent` + `replaceChildren`; added `strict-origin-when-cross-origin` referrer meta and `crossorigin="anonymous"` on CDN stylesheet; added `.env` to `frontend/.gitignore`.
- **Verification:** `cd frontend && npm run build` succeeded (`✓ built in 36.19s`).

### REM-09 (LOW-01, LOW-03, LOW-04): Firebase Startup Guard, Mongoose Cleanup & Password Stub
- **Files Modified:** `backend/src/services/firebase.service.js`, `backend/src/config/database.js`, `backend/src/models/user.model.js`, `backend/src/controllers/user.controller.js`
- **Changes Implemented:** Guarded Firebase Admin initialization when env vars are absent; removed deprecated Mongoose 7 options and unused `bcryptjs` import; updated `changePassword` stub to return HTTP 400 indicating OTP-only authentication.
- **Verification:** `node --test tests/api.test.js tests/security.test.js` (`18/18` passing).
