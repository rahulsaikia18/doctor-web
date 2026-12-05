const express = require('express');
const router = express.Router();
const { validateTwilioSignature } = require('../services/whatsapp.service');

const verifyTwilioWebhook = (req, res, next) => {
  if (process.env.NODE_ENV === 'production' || process.env.TWILIO_AUTH_TOKEN) {
    if (!validateTwilioSignature(req)) {
      return res.status(403).json({
        success: false,
        message: 'Invalid Twilio webhook signature',
      });
    }
  }
  next();
};

// Twilio delivery status callback
router.post('/status', verifyTwilioWebhook, (req, res) => {
  const { MessageSid, MessageStatus, To, ErrorCode, ErrorMessage } = req.body || {};
  console.log('[WhatsApp Status Callback]', {
    sid: MessageSid,
    status: MessageStatus,
    to: To,
    errorCode: ErrorCode || null,
    errorMessage: ErrorMessage || null,
  });
  res.status(200).json({ success: true });
});

// Twilio incoming WhatsApp message webhook
router.post('/webhook', verifyTwilioWebhook, (req, res) => {
  const { From, Body, MessageSid } = req.body || {};
  console.log('[WhatsApp Incoming Webhook]', {
    sid: MessageSid,
    from: From,
    hasBody: Boolean(Body),
  });
  res.type('text/xml').status(200).send('<Response></Response>');
});

module.exports = router;
