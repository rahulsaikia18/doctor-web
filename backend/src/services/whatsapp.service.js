const twilio = require('twilio');

/**
 * Normalize and validate a phone number into E.164 format (+<country><number>).
 * Defaults 10-digit numbers to +91 (India).
 */
function formatWhatsAppPhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return null;
  }

  let cleaned = phone.replace(/[^0-9+]/g, '');
  if (/^\d{10}$/.test(cleaned)) {
    cleaned = `+91${cleaned}`;
  } else if (!cleaned.startsWith('+') && /^\d{11,15}$/.test(cleaned)) {
    cleaned = `+${cleaned}`;
  }

  if (!/^\+[1-9]\d{6,14}$/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

/**
 * Send a WhatsApp message via Twilio WhatsApp Business API.
 * In non-production environments, skips real delivery unless TWILIO_ALLOW_DEV_SEND=true.
 */
async function sendWhatsAppMessage({ to, body, mediaUrl, statusCallback }) {
  const formattedTo = formatWhatsAppPhone(to);
  if (!formattedTo) {
    return { success: false, status: 'invalid_phone', error: 'Invalid recipient phone number' };
  }

  if (!body || typeof body !== 'string' || !body.trim()) {
    return { success: false, status: 'invalid_message', error: 'Message body is required' };
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

  if (!accountSid || !authToken) {
    console.warn('[WhatsApp] Twilio credentials missing in environment variables');
    return { success: false, status: 'missing_credentials', error: 'Twilio credentials not configured' };
  }

  const allowSendInDev = process.env.TWILIO_ALLOW_DEV_SEND === 'true';
  if (process.env.NODE_ENV !== 'production' && !allowSendInDev) {
    console.info('[WhatsApp][DryRun] Suppressed real send in non-production environment', {
      to: `whatsapp:${formattedTo}`,
      hasMedia: Boolean(mediaUrl),
    });
    return { success: true, status: 'dry_run', to: `whatsapp:${formattedTo}` };
  }

  try {
    const client = twilio(accountSid, authToken);
    const payload = {
      from: fromNumber.startsWith('whatsapp:') ? fromNumber : `whatsapp:${fromNumber}`,
      to: `whatsapp:${formattedTo}`,
      body: body.trim().slice(0, 1600),
    };

    if (mediaUrl) {
      payload.mediaUrl = Array.isArray(mediaUrl) ? mediaUrl : [mediaUrl];
    }

    const callbackUrl = statusCallback || process.env.TWILIO_STATUS_CALLBACK_URL;
    if (callbackUrl) {
      payload.statusCallback = callbackUrl;
    }

    const message = await client.messages.create(payload);
    return {
      success: true,
      status: 'sent',
      sid: message.sid,
      twilioStatus: message.status,
    };
  } catch (error) {
    console.error('[WhatsApp] Twilio send error:', error.message);
    return {
      success: false,
      status: 'failed',
      error: error.message,
    };
  }
}

/**
 * Validate incoming Twilio webhook signature.
 */
function validateTwilioSignature(req) {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!authToken) return false;

  const signature = req.headers['x-twilio-signature'];
  if (!signature) return false;

  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const url = `${protocol}://${req.get('host')}${req.originalUrl}`;
  return twilio.validateRequest(authToken, signature, url, req.body || {});
}

module.exports = {
  formatWhatsAppPhone,
  sendWhatsAppMessage,
  validateTwilioSignature,
};
