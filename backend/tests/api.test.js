const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const whatsappService = require('../src/services/whatsapp.service');
const adminRouter = require('../src/routes/admin.routes');
const bookingController = require('../src/controllers/booking.controller');
const authMiddleware = require('../src/middleware/auth');
const User = require('../src/models/user.model');

test('WhatsApp phone formatting and validation', () => {
  assert.equal(whatsappService.formatWhatsAppPhone('9876543210'), '+919876543210');
  assert.equal(whatsappService.formatWhatsAppPhone('+91 98765 43210'), '+919876543210');
  assert.equal(whatsappService.formatWhatsAppPhone('123'), null);
  assert.equal(whatsappService.formatWhatsAppPhone(''), null);
});

test('WhatsApp sendWhatsAppMessage dry-run and validation', async () => {
  const invalidPhone = await whatsappService.sendWhatsAppMessage({ to: '123', body: 'Hello' });
  assert.equal(invalidPhone.success, false);
  assert.equal(invalidPhone.status, 'invalid_phone');

  const emptyBody = await whatsappService.sendWhatsAppMessage({ to: '9876543210', body: '   ' });
  assert.equal(emptyBody.success, false);
  assert.equal(emptyBody.status, 'invalid_message');

  const prevSid = process.env.TWILIO_ACCOUNT_SID;
  const prevToken = process.env.TWILIO_AUTH_TOKEN;
  const prevEnv = process.env.NODE_ENV;
  const prevAllow = process.env.TWILIO_ALLOW_DEV_SEND;

  process.env.TWILIO_ACCOUNT_SID = 'AC_TEST_SID';
  process.env.TWILIO_AUTH_TOKEN = 'TEST_AUTH_TOKEN';
  process.env.NODE_ENV = 'development';
  delete process.env.TWILIO_ALLOW_DEV_SEND;

  const dryRun = await whatsappService.sendWhatsAppMessage({
    to: '9876543210',
    body: 'Test report ready',
  });
  assert.equal(dryRun.success, true);
  assert.equal(dryRun.status, 'dry_run');

  process.env.TWILIO_ACCOUNT_SID = prevSid;
  process.env.TWILIO_AUTH_TOKEN = prevToken;
  process.env.NODE_ENV = prevEnv;
  if (prevAllow !== undefined) process.env.TWILIO_ALLOW_DEV_SEND = prevAllow;
});

test('admin.routes registers /tests/export before /tests/:id', () => {
  const routes = adminRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods),
    }));

  const exportIdx = routes.findIndex((r) => r.path === '/tests/export' && r.methods.includes('get'));
  const byIdIdx = routes.findIndex((r) => r.path === '/tests/:id' && r.methods.includes('get'));

  assert.ok(exportIdx !== -1, '/tests/export route should exist');
  assert.ok(byIdIdx !== -1, '/tests/:id route should exist');
  assert.ok(exportIdx < byIdIdx, '/tests/export must be registered before /tests/:id');
});

test('confirmBooking rejects missing Razorpay signature parameters', async () => {
  const req = { body: { orderId: 'BOOK_123' }, user: { id: '507f1f77bcf86cd799439011' } };
  let statusCode = 200;
  let payload = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      payload = data;
      return this;
    },
  };

  await bookingController.confirmBooking(req, res);
  assert.equal(statusCode, 400);
  assert.equal(payload.success, false);
});

test('auth.protect blocks deactivated users', async () => {
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test_secret_key';
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);

  const origFindById = User.findById;
  User.findById = () => ({
    select: async () => ({ _id: '507f1f77bcf86cd799439011', isActive: false, role: 'user' }),
  });

  const req = { headers: { authorization: `Bearer ${token}` } };
  let statusCode = 200;
  let payload = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      payload = data;
      return this;
    },
  };

  let nextCalled = false;
  await authMiddleware.protect(req, res, () => {
    nextCalled = true;
  });

  User.findById = origFindById;
  process.env.JWT_SECRET = prevSecret;

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 401);
  assert.equal(payload.success, false);
});
