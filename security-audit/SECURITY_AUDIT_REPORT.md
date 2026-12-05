# Security Audit Report — Doctor Web (Dupleix Diagnostic Centre)

**Audit Date:** 2026-12-05  
**Scope:** `/frontend` (React 19 + Vite + Redux Toolkit), `/backend` (Node.js + Express + Mongoose), Database Models, Infrastructure & Deployment Configs (`.github/workflows/deploy.yml`, `DEPLOYMENT.md`, `ecosystem.config.cjs`).

---

## 1. Project Architecture Overview

- **Frontend (`/frontend`):** React 19.2, Vite 7.2.4, React Router 7, Redux Toolkit 2.11, Axios 1.13, Firebase JS SDK 12.8 (Phone OTP Auth), Tailwind CSS 4.
- **Backend (`/backend`):** Node.js 22, Express 4.18, Mongoose 7.5 (MongoDB), Firebase Admin 11.11 (ID Token verification), JWT (`jsonwebtoken` 9.0.2), Razorpay 2.9.6, Twilio 6.0.2 (WhatsApp Business API), Multer 1.4.5-lts.1, Helmet 7.0.0, `express-rate-limit` 6.10.0, `express-mongo-sanitize`, `xss-clean`, `hpp`.
- **Infrastructure:** AWS EC2 (Ubuntu 24.04 LTS), PM2 (`ecosystem.config.cjs`), Nginx reverse proxy, Let's Encrypt SSL, GitHub Actions CI/CD (`.github/workflows/deploy.yml`).

---

## 2. Existing Security Features (Baseline)

- **Helmet & Security Headers:** `helmet` configured in `backend/src/app.js` and `backend/src/middleware/security.js`.
- **Input Sanitization Middleware:** `express-mongo-sanitize`, `xss-clean`, and `hpp` applied globally in `app.js`.
- **Rate Limiting:** `express-rate-limit` applied on `/api/auth` (20 req/15m) and `/api` (150 req/15m).
- **Authentication & RBAC:** Firebase Phone OTP verification via `firebase-admin` followed by server-signed JWT (`auth.protect`, `auth.authorize('admin')`). Deactivated users (`isActive === false`) are blocked.
- **Twilio Webhook Verification:** `whatsapp.routes.js` verifies `X-Twilio-Signature` via `twilio.validateRequest` in production or when `TWILIO_AUTH_TOKEN` is set.
- **Path Containment in Report Download:** `user.controller.js` `downloadReport` uses `path.resolve` containment checks under `uploads/`.

---

## 3. Vulnerabilities Discovered & Remediated

### Critical Severity
| ID | Title | Location | Status |
|---|---|---|---|
| **CRIT-01** | Client-Controlled Pricing in Payment Order Creation | `backend/src/controllers/payment.controller.js` (`createOrder`) | **FIXED** |
| **CRIT-02** | Payment Order-Swap / Signature Replay Bypass | `backend/src/controllers/payment.controller.js` (`verifyPayment`), `backend/src/controllers/booking.controller.js` (`confirmBooking`) | **FIXED** |

### High Severity
| ID | Title | Location | Status |
|---|---|---|---|
| **HIGH-01** | Unauthenticated Public Access to Sensitive Medical Files (`/uploads/prescriptions`, `/reports`, `/cvs`) | `backend/src/app.js`, `backend/src/controllers/admin.controller.js` | **FIXED** |
| **HIGH-02** | Weak File Upload Validation (Client MIME Trust & Arbitrary Extension) | `backend/src/utils/fileUpload.js` | **FIXED** |
| **HIGH-03** | Non-Constant-Time Signature & API Key Verification + Query Param Key Leak | `backend/src/services/razorpay.service.js`, `backend/src/middleware/security.js` | **FIXED** |
| **HIGH-04** | Ineffective Security Middleware (No-op `bruteForceProtection`, Duplicate `helmet()`, Permissive Dev CORS, `auditLog` Mutating `req.body` & Logging `responseBody`) | `backend/src/middleware/security.js`, `backend/src/app.js`, `backend/src/routes/auth.routes.js` | **FIXED** |
| **HIGH-05** | Mass Assignment Across User, Admin, Blog & Job Controllers | `user.controller.js`, `admin.controller.js`, `blog.controller.js`, `job.controller.js` | **FIXED** |
| **HIGH-06** | ReDoS via Unescaped `$regex` / `new RegExp` & Unbounded Pagination | `public.controller.js`, `admin.controller.js`, `user.controller.js`, `payment.controller.js` | **FIXED** |
| **HIGH-07** | Vulnerable Production Dependencies (`npm audit --omit=dev`: 5 Critical, 22 High in Backend) | `backend/package.json` (`multer` 1.x, `express` 4.x, `firebase-admin` 11.x, etc.) | **UNRESOLVED (Requires Major Upgrade Testing)** |

### Medium Severity
| ID | Title | Location | Status |
|---|---|---|---|
| **MED-01** | CSV Formula Injection in `exportTests` | `backend/src/controllers/admin.controller.js` | **FIXED** |
| **MED-02** | Internal Error & Role Disclosure in Responses | `errorHandler.js`, `auth.js`, `auth.controller.js`, `app.js` (404) | **FIXED** |
| **MED-03** | Coupon Usage Race Condition & Type Coercion | `backend/src/controllers/payment.controller.js`, `public.controller.js` | **FIXED** |
| **MED-04** | Admin Routes Missing Route-Level `ProtectedRoute` Guard in React Router | `frontend/src/App.jsx`, `frontend/src/components/ProtectedRoute.jsx` | **FIXED** |
| **MED-05** | DOM `innerHTML` Usage in Image Fallback Handlers | `AdminContentAbout.jsx`, `DoctorManagement.jsx` | **FIXED** |
| **MED-06** | `frontend/.env` Tracked in Git & Missing `.env` in `frontend/.gitignore` | `frontend/.gitignore`, Git index | **PARTIAL** (`.gitignore` updated; `git rm --cached frontend/.env` manual step documented) |
| **MED-07** | JWT Stored in `localStorage` Without Short-Lived Refresh Token Rotation | `frontend/src/redux/slices/authSlice.js`, `backend/src/models/user.model.js` | **UNRESOLVED (Architectural Change)** |

### Low / Informational
| ID | Title | Location | Status |
|---|---|---|---|
| **LOW-01** | Process Crash on Startup When Firebase Env Vars Are Unset | `backend/src/services/firebase.service.js` | **FIXED** |
| **LOW-02** | Missing `referrer` Meta & `crossorigin` on External CDN Link | `frontend/index.html` | **FIXED** |
| **LOW-03** | Deprecated Mongoose Connection Options & Unused `bcryptjs` Import | `backend/src/config/database.js`, `backend/src/models/user.model.js` | **FIXED** |
| **LOW-04** | Stubbed `changePassword` Returning 200 OK | `backend/src/controllers/user.controller.js` | **FIXED** |
| **LOW-05** | Leftover Junk File `backend/hetto.txt` & Pre-existing Frontend ESLint Errors | `backend/hetto.txt`, `frontend/src/**` | **NOTED** |

---

## 4. Database Security Audit

- **Connection:** Uses `MONGODB_URI` from environment variables; deprecated `useNewUrlParser` / `useUnifiedTopology` removed.
- **Injection Protection:** `express-mongo-sanitize` enabled globally; all dynamic `$regex` search queries now escaped via `escapeRegex()` and bounded to 100 chars; ObjectId format validated in order item lookups.
- **Sensitive Data Projection:** User queries strip `-__v -firebaseUID -password`; `auditLog` no longer logs `responseBody` or unredacted `idToken`/`razorpaySignature`.
- **Remaining Gap:** No automated MongoDB backup script or field-level encryption for PII/medical metadata is configured in the repository (must be managed at MongoDB Atlas / infrastructure level).

---

## 5. Server & Infrastructure Security Audit

- **Deployment Guide (`DEPLOYMENT.md`):** Recommends Ubuntu 24.04 LTS, Nginx reverse proxy, Let's Encrypt HTTPS, and `pm2`.
- **Gaps Identified:**
  - `DEPLOYMENT.md` Nginx snippet lacks HTTP->HTTPS redirect, HSTS, `X-Content-Type-Options`, and `server_tokens off;`.
  - GitHub Actions SSH step uses `StrictHostKeyChecking` via `ssh-keyscan` and `git reset --hard origin/main` without `npm audit` gating.
  - `backend/ecosystem.config.cjs` runs in `fork` mode with `instances: 1` (rate-limiter uses in-memory store, which is fine for 1 instance, but would need Redis if scaled to cluster mode).

---

## 6. Final Security Assessment

All **Critical** and **code-level High** vulnerabilities (pricing tampering, payment order-swap bypass, unauthenticated medical file exposure, weak upload validation, timing-unsafe signature checks, ReDoS, mass assignment, broken brute-force middleware) have been **fixed and verified** with automated tests (`18/18` passing) and a clean frontend production build.  
**Production Readiness:** **Conditionally Ready** — code-level vulnerabilities are resolved, but dependency upgrades (`npm audit` Critical/High packages like `multer` 1.x -> 2.x), untrack of `frontend/.env` in Git, and Nginx hardening in production should be completed before final go-live.
