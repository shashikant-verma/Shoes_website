const test = require('node:test');
const assert = require('node:assert/strict');
const { createOrder } = require('./orderController');

test('direct demo checkout is unavailable in production', async () => {
  const originalEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  let statusCode;
  let responseBody;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  try {
    await createOrder({ body: {} }, response, error => {
      throw error;
    });
  } finally {
    if (originalEnvironment === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalEnvironment;
    }
  }

  assert.equal(statusCode, 403);
  assert.equal(responseBody.success, false);
  assert.match(responseBody.message, /payment gateway/i);
});
