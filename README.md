# Doctor Web (Dupleix Diagnostics)

Full-stack diagnostic & healthcare web application with a React/Vite/Redux Toolkit frontend and an Express/MongoDB backend.

## Structure

- `backend/` — Express API, Mongoose models, JWT + Firebase OTP auth, Razorpay payments, Twilio WhatsApp notifications, and Multer file uploads (`/uploads`).
- `frontend/` — React 19 + Vite + Tailwind CSS + Redux Toolkit web app (patient portal + admin dashboard).

## Setup

### Backend

1. Copy `backend/.env.example` to `backend/.env` and fill in your credentials (`MONGODB_URI`, `JWT_SECRET`, `FIREBASE_*`, `RAZORPAY_*`, `TWILIO_*`).
2. Install dependencies and start:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. Run backend tests:
   ```bash
   cd backend
   node --test tests/api.test.js
   ```

### Twilio WhatsApp Configuration

WhatsApp report notifications are handled via `backend/src/services/whatsapp.service.js` using the official `twilio` SDK:
- Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_WHATSAPP_NUMBER`.
- In non-production (`NODE_ENV !== 'production'`), sends run in safe dry-run mode unless `TWILIO_ALLOW_DEV_SEND=true`.
- Twilio webhook endpoints (signature-verified via `X-Twilio-Signature`):
  - `POST /api/whatsapp/status` (delivery status callbacks)
  - `POST /api/whatsapp/webhook` (incoming messages)

### Frontend

1. Configure `VITE_API_URL` in `frontend/.env` if the backend is not at `http://localhost:5000`.
2. Install dependencies, build, and lint:
   ```bash
   cd frontend
   npm install
   npm run dev
   npm run build
   npm run lint
   ```
