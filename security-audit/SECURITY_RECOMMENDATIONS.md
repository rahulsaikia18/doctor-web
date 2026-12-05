# Security Recommendations & Manual Actions

## 1. Immediate Manual Actions Before Production Deployment

1. **Untrack `frontend/.env` from Git:**
   `frontend/.env` is currently tracked in the Git index. Run:
   ```bash
   git rm --cached frontend/.env
   git commit -m "chore: stop tracking frontend/.env"
   ```
   Verify `backend/.env` is never committed and rotate any keys if the repository was previously public.

2. **Remove Leftover Test Artifact:**
   Delete `backend/hetto.txt` (contains `"hello"`).

3. **Verify Production Environment Variables (`backend/.env`):**
   - Ensure `NODE_ENV=production`.
   - Set `JWT_SECRET` to a cryptographically random string (>= 32 bytes, e.g., `openssl rand -hex 32`).
   - Set `CORS_ORIGIN` to the exact production origin(s) (e.g., `https://dupleixdiagnostics.online,https://www.dupleixdiagnostics.online`).
   - Ensure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `FIREBASE_*`, and `TWILIO_*` are populated with live production credentials.

---

## 2. Dependency Remediation (Phase 8)

`npm audit --omit=dev` reported:
- **Backend:** 36 vulnerabilities (`5 critical`, `22 high`, `8 moderate`, `1 low`).
- **Frontend:** 15 vulnerabilities (`2 critical`, `11 high`, `2 moderate`, `0 low`).

**Recommended Plan (avoid blind `npm audit fix --force`):**
1. Upgrade `multer` (`^1.4.5-lts.1` -> `2.x`) and test all multipart upload endpoints (`/prescriptions`, `/reports/upload`, `/jobs/apply`, `/doctors`, `/tests`, `/packages`, `/blogs`, `/organs`).
2. Run `npm audit fix` (without `--force`) on both `backend/` and `frontend/` to resolve non-breaking semver-compatible advisories, then re-run `node --test tests/api.test.js tests/security.test.js` and `npm run build`.
3. Evaluate `express` 4 -> 5 and `firebase-admin` 11 -> 13+ in a dedicated staging branch.

---

## 3. Infrastructure & Nginx Hardening (`DEPLOYMENT.md`)

Enhance the Nginx server block in production:
- Add `server_tokens off;` in `/etc/nginx/nginx.conf`.
- Redirect all HTTP (port 80) traffic to HTTPS (port 443) after Certbot setup.
- Add Nginx headers for static frontend assets (`frontend/dist`):
  - `Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`
  - `X-Content-Type-Options "nosniff" always;`
  - `X-Frame-Options "SAMEORIGIN" always;`
  - `Referrer-Policy "strict-origin-when-cross-origin" always;`
- Restrict MongoDB Atlas Network Access to the EC2 instance's Elastic IP (never `0.0.0.0/0`).
- Enable automated daily MongoDB Atlas snapshots / backups.

---

## 4. Future Security Improvements

- **HttpOnly Cookie + Short-Lived Access / Refresh Tokens:** Migrate JWT storage from `localStorage` to `HttpOnly; Secure; SameSite=Lax` cookies with short-lived access tokens (15m) and rotating refresh tokens.
- **Magic-Byte File Verification:** Add `file-type` magic-byte inspection after Multer upload for defense-in-depth beyond MIME/extension checks.
- **Centralized Logging & Alerting:** Ship Winston/JSON logs and `[AUDIT LOG]` / `[MongoSanitize]` events to CloudWatch or an external SIEM, and alert on spikes in 401/403/429 responses.
- **Pre-existing Frontend ESLint Cleanup:** Address the 95 pre-existing ESLint errors in `frontend/src` and add `npm run lint` to `.github/workflows/deploy.yml`.
- **Periodic Audits:** Re-run `npm audit` weekly in CI and schedule full security reviews quarterly or before major releases.
