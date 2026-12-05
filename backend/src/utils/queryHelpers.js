const crypto = require('crypto');

/**
 * Escape special regex characters to prevent ReDoS when building MongoDB $regex queries.
 */
function escapeRegex(input, maxLength = 100) {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim().slice(0, maxLength);
  return trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse and bound pagination parameters safely.
 */
function parsePagination(query = {}, defaultLimit = 10, maxLimit = 100) {
  const rawPage = parseInt(query.page, 10);
  const rawLimit = parseInt(query.limit, 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Pick only allowlisted fields from an input object to prevent mass assignment.
 */
function pickFields(source, allowedFields) {
  const result = {};
  if (!source || typeof source !== 'object') return result;
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

/**
 * Neutralize CSV formula injection (DDE / spreadsheet formulas) and quote safely.
 */
function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Return a safe error message without leaking internals in production.
 */
function safeErrorMessage(error, fallback = 'Internal server error') {
  if (process.env.NODE_ENV === 'production') {
    return fallback;
  }
  return error && error.message ? error.message : fallback;
}

/**
 * Generate a short-lived HMAC-SHA256 token for temporary report media access (e.g. Twilio WhatsApp).
 */
function signMediaToken(orderId, reportId, ttlSeconds = 3600) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${orderId}:${reportId}:${exp}`;
  const token = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return { token, exp };
}

/**
 * Verify a short-lived HMAC-SHA256 media access token using constant-time comparison.
 */
function verifyMediaToken(orderId, reportId, token, exp) {
  const secret = process.env.JWT_SECRET;
  if (!secret || !token || !exp) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || Math.floor(Date.now() / 1000) > expNum) {
    return false;
  }
  const payload = `${orderId}:${reportId}:${expNum}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(token), 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

module.exports = {
  escapeRegex,
  parsePagination,
  pickFields,
  sanitizeCsvCell,
  safeErrorMessage,
  signMediaToken,
  verifyMediaToken,
};
