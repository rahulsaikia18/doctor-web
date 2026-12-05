const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const User = require('../src/models/user.model');
const TestModel = require('../src/models/test.model');
const Order = require('../src/models/order.model');
const Booking = require('../src/models/booking.model');
const razorpayService = require('../src/services/razorpay.service');
const securityMiddleware = require('../src/middleware/security');
const errorHandler = require('../src/middleware/errorHandler');
const paymentController = require('../src/controllers/payment.controller');
const bookingController = require('../src/controllers/booking.controller');
const {
  escapeRegex,
  parsePagination,
  pickFields,
  sanitizeCsvCell,
  signMediaToken,
  verifyMediaToken,
} = require('../src/utils/queryHelpers');

function makeRes() {
  const res = {
    statusCode: 200,
    body: null,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

const { Duplex } = require('stream');

function invokeApp(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const socket = new Duplex({
      read() {},
      write(_chunk, _enc, cb) { cb(); },
    });
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = 'GET';
    req.url = path;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
    );

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = function (chunk, encoding, cb) {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };
    res.end = function (chunk, encoding, cb) {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const raw = Buffer.concat(chunks).toString('utf8');
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch {
        data = raw;
      }
      resolve({ status: res.statusCode, data, headers: res.getHeaders() });
      return origEnd(chunk, encoding, cb);
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

test('Unauthorized API access returns 401 on protected routes', async () => {
  for (const path of [
    '/api/admin/users',
    '/api/user/profile',
    '/api/payment/history',
    '/api/booking/slots',
  ]) {
    const res = await invokeApp(path);
    assert.equal(res.status, 401, `${path} must require authentication`);
    assert.equal(res.data.success, false);
  }
});

test('Invalid and expired JWTs are rejected with 401', async () => {
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test_jwt_secret_12345';

  const invalidRes = await invokeApp('/api/user/profile', {
    Authorization: 'Bearer invalid.jwt.token',
  });
  assert.equal(invalidRes.status, 401);

  const expiredToken = jwt.sign(
    { id: '507f1f77bcf86cd799439011', role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: -10 }
  );
  const expiredRes = await invokeApp('/api/user/profile', {
    Authorization: `Bearer ${expiredToken}`,
  });
  assert.equal(expiredRes.status, 401);

  process.env.JWT_SECRET = prevSecret;
});

test('Non-admin user receives 403 on admin routes without leaking role name', async () => {
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test_jwt_secret_12345';
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'user' }, process.env.JWT_SECRET);

  const origFindById = User.findById;
  User.findById = () => ({
    select: async () => ({ _id: '507f1f77bcf86cd799439011', isActive: true, role: 'user' }),
  });

  try {
    const res = await invokeApp('/api/admin/users', {
      Authorization: `Bearer ${token}`,
    });
    assert.equal(res.status, 403);
    assert.equal(res.data.success, false);
    assert.ok(!res.data.message.includes('user'), '403 message should not echo user role');
  } finally {
    User.findById = origFindById;
    process.env.JWT_SECRET = prevSecret;
  }
});

test('Private upload directories (/uploads/prescriptions, /reports, /cvs) return 403', async () => {
  for (const p of [
    '/uploads/prescriptions/test.pdf',
    '/uploads/reports/secret.pdf',
    '/uploads/cvs/resume.pdf',
  ]) {
    const res = await invokeApp(p);
    assert.equal(res.status, 403, `${p} must not be publicly accessible`);
  }
});

test('paymentController.createOrder ignores client-supplied price and uses DB price', async () => {
  const origTestFindOne = TestModel.findOne;
  const origOrderSave = Order.prototype.save;

  let savedOrder = null;
  TestModel.findOne = () => ({
    lean: async () => ({
      _id: '507f1f77bcf86cd799439022',
      title: 'Complete Blood Count',
      price: 1500,
      discountedPrice: 1200,
      isActive: true,
    }),
  });
  Order.prototype.save = async function () {
    savedOrder = this;
    return this;
  };

  try {
    const req = {
      user: { id: '507f1f77bcf86cd799439011', fullName: 'Test User', phoneNumber: '9876543210', email: 't@example.com' },
      body: {
        items: [{ itemType: 'test', itemId: '507f1f77bcf86cd799439022', name: 'Fake', price: 1, quantity: 2 }],
      },
    };
    const res = makeRes();
    await paymentController.createOrder(req, res);

    assert.equal(res.statusCode, 200);
    assert.ok(savedOrder, 'Order should be saved');
    assert.equal(savedOrder.totalAmount, 2400, 'Total must be 1200 * 2, not client price 1 * 2');
    assert.equal(savedOrder.finalAmount, 2400);
  } finally {
    TestModel.findOne = origTestFindOne;
    Order.prototype.save = origOrderSave;
  }
});

test('paymentController.verifyPayment rejects mismatched razorpayOrderId (order-swap prevention)', async () => {
  const origFindOne = Order.findOne;
  Order.findOne = async (query) => {
    // Only return order if razorpayOrderId matches
    if (query['payment.razorpayOrderId'] === 'order_A') {
      return { orderId: 'ORD_A', payment: { razorpayOrderId: 'order_A', status: 'pending' } };
    }
    return null;
  };

  try {
    const req = {
      user: { id: '507f1f77bcf86cd799439011' },
      body: {
        orderId: 'ORD_A',
        razorpayOrderId: 'order_B',
        razorpayPaymentId: 'pay_B',
        razorpaySignature: 'sig_B',
      },
    };
    const res = makeRes();
    await paymentController.verifyPayment(req, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
  } finally {
    Order.findOne = origFindOne;
  }
});

test('bookingController.confirmBooking requires both internalOrderId and razorpayOrderId (no $or bypass)', async () => {
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret';

  const rzpOrderId = 'order_B';
  const rzpPaymentId = 'pay_B';
  const validSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest('hex');

  const origFindOne = Booking.findOne;
  let capturedQuery = null;
  Booking.findOne = async (q) => {
    capturedQuery = q;
    return null;
  };

  try {
    const req = {
      user: { id: '507f1f77bcf86cd799439011' },
      body: {
        orderId: 'BOOK_A',
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      },
    };
    const res = makeRes();
    await bookingController.confirmBooking(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(capturedQuery.$or, undefined, 'Must not use $or to match booking');
    assert.equal(capturedQuery.internalOrderId, 'BOOK_A');
    assert.equal(capturedQuery.razorpayOrderId, rzpOrderId);
  } finally {
    Booking.findOne = origFindOne;
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test('razorpayService.verifySignature uses constant-time comparison and validates correctly', () => {
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = 'rzp_secret_123';
  const validSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update('order_1|pay_1')
    .digest('hex');

  assert.equal(razorpayService.verifySignature('order_1', 'pay_1', validSig), true);
  assert.equal(razorpayService.verifySignature('order_1', 'pay_1', 'bad_sig'), false);
  assert.equal(razorpayService.verifySignature('order_1', 'pay_1', validSig.replace(/^./, 'x')), false);

  process.env.RAZORPAY_KEY_SECRET = prevSecret;
});

test('Query helpers neutralize ReDoS, unbounded pagination, mass assignment, and CSV injection', () => {
  assert.equal(escapeRegex('blood.*(a+)+$'), 'blood\\.\\*\\(a\\+\\)\\+\\$');
  assert.deepEqual(parsePagination({ page: '-5', limit: '999999' }, 10, 50), {
    page: 1,
    limit: 50,
    skip: 0,
  });
  assert.deepEqual(pickFields({ name: 'Test', role: 'admin', isAdmin: true }, ['name']), {
    name: 'Test',
  });
  assert.equal(sanitizeCsvCell('=CMD|"/C calc"!A0'), `"'=CMD|""/C calc""!A0"`);
  assert.equal(sanitizeCsvCell('+1+1'), `"'+1+1"`);
});

test('Signed media token validates and rejects tampered/expired tokens', () => {
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'media_secret_123';

  const signed = signMediaToken('ORD_1', 'REP_1', 60);
  assert.ok(signed && signed.token);
  assert.equal(verifyMediaToken('ORD_1', 'REP_1', signed.token, signed.exp), true);
  assert.equal(verifyMediaToken('ORD_2', 'REP_1', signed.token, signed.exp), false);
  assert.equal(verifyMediaToken('ORD_1', 'REP_1', 'tampered', signed.exp), false);
  assert.equal(verifyMediaToken('ORD_1', 'REP_1', signed.token, 1000), false);

  process.env.JWT_SECRET = prevSecret;
});

test('CORS rejects unauthorized origins in production mode', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevCors = process.env.CORS_ORIGIN;
  process.env.NODE_ENV = 'production';
  process.env.CORS_ORIGIN = 'https://dupleixdiagnostics.online';

  securityMiddleware.corsOptions.origin('https://evil.example.com', (err) => {
    assert.ok(err instanceof Error);
  });

  securityMiddleware.corsOptions.origin('https://dupleixdiagnostics.online', (err, allowed) => {
    assert.equal(err, null);
    assert.equal(allowed, true);
  });

  process.env.NODE_ENV = prevEnv;
  process.env.CORS_ORIGIN = prevCors;
});

test('apiKeyAuth fails closed when API_KEY is unset and rejects query param keys', () => {
  const prevKey = process.env.API_KEY;
  delete process.env.API_KEY;

  const res1 = makeRes();
  securityMiddleware.apiKeyAuth({ headers: {}, query: { apiKey: 'abc' } }, res1, () => {});
  assert.equal(res1.statusCode, 503);

  process.env.API_KEY = 'super_secret_api_key';
  const res2 = makeRes();
  securityMiddleware.apiKeyAuth({ headers: {}, query: { apiKey: 'super_secret_api_key' } }, res2, () => {});
  assert.equal(res2.statusCode, 401);

  let passed = false;
  const res3 = makeRes();
  securityMiddleware.apiKeyAuth({ headers: { 'x-api-key': 'super_secret_api_key' }, query: {} }, res3, () => {
    passed = true;
  });
  assert.equal(passed, true);

  process.env.API_KEY = prevKey;
});

test('errorHandler hides internal 500 error details in production', () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  const res = makeRes();
  errorHandler(new Error('ECONNREFUSED 10.0.0.5:27017'), {}, res, () => {});
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.error, 'Internal Server Error');

  process.env.NODE_ENV = prevEnv;
});
