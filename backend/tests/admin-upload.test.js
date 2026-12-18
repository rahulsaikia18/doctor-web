const test = require('node:test');
const assert = require('node:assert/strict');

const Package = require('../src/models/package.model');
const Blog = require('../src/models/blog.model');
const adminController = require('../src/controllers/admin.controller');
const blogController = require('../src/controllers/blog.controller');

function makeRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

test('adminController.updatePackage parses stringified organs "[]" and ["[]"] without CastError', async () => {
  const origFindByIdAndUpdate = Package.findByIdAndUpdate;
  let capturedUpdate = null;

  Package.findByIdAndUpdate = async (id, updateData) => {
    capturedUpdate = updateData;
    return { _id: id, ...updateData };
  };

  try {
    const req = {
      params: { id: '507f1f77bcf86cd799439011' },
      body: {
        name: 'Basic Health',
        price: '999',
        originalPrice: '1299',
        tests: '[{"test":"507f1f77bcf86cd799439012","quantity":1}]',
        benefits: '["Fast results"]',
        suitableFor: '["Adults"]',
        organs: '[]',
        isActive: 'true',
        isPopular: 'false',
      },
      file: { filename: 'pkg-123.png' },
    };
    const res = makeRes();

    await adminController.updatePackage(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(capturedUpdate.organs, []);
    assert.equal(capturedUpdate.image, '/uploads/packages/pkg-123.png');
    assert.equal(capturedUpdate.price, 999);
    assert.equal(capturedUpdate.isActive, true);
    assert.equal(capturedUpdate.isPopular, false);

    // Also verify wrapped ["[]"] edge case
    req.body.organs = ['[]'];
    await adminController.updatePackage(req, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(capturedUpdate.organs, []);
  } finally {
    Package.findByIdAndUpdate = origFindByIdAndUpdate;
  }
});

test('adminController.updatePackage preserves omitted fields on partial updates', async () => {
  const origFindByIdAndUpdate = Package.findByIdAndUpdate;
  let capturedUpdate = null;

  Package.findByIdAndUpdate = async (id, updateData) => {
    capturedUpdate = updateData;
    return { _id: id, ...updateData };
  };

  try {
    const req = {
      params: { id: '507f1f77bcf86cd799439011' },
      body: { isPopular: true },
    };
    const res = makeRes();

    await adminController.updatePackage(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(capturedUpdate.isPopular, true);
    assert.equal('price' in capturedUpdate, false);
    assert.equal('isActive' in capturedUpdate, false);
  } finally {
    Package.findByIdAndUpdate = origFindByIdAndUpdate;
  }
});

test('blogController.createBlog keeps description field from multipart body', async () => {
  const origSave = Blog.prototype.save;
  let savedDoc = null;

  Blog.prototype.save = async function () {
    savedDoc = this;
    return this;
  };

  try {
    const req = {
      body: {
        title: 'Health Tips',
        description: 'Stay hydrated daily.',
        isActive: 'true',
      },
      file: { filename: 'blog-123.jpg' },
    };
    const res = makeRes();

    await blogController.createBlog(req, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(savedDoc.description, 'Stay hydrated daily.');
    assert.equal(savedDoc.imageUrl, '/uploads/blogs/blog-123.jpg');
    assert.equal(savedDoc.isActive, true);
  } finally {
    Blog.prototype.save = origSave;
  }
});
