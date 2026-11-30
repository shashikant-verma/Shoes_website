const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const productRoutes = require('./productRoutes');

const startTestServer = async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/products', productRoutes);

  const server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener));
  });
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const address = server.address();
  return `http://127.0.0.1:${address.port}`;
};

test('requires admin authentication for both bulk product endpoints', async (t) => {
  const baseUrl = await startTestServer(t);
  for (const endpoint of ['/api/products/bulk/validate', '/api/products/bulk/import']) {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: [] })
    });
    const body = await response.json();
    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  }
});

test('does not expose inactive product lists to unauthenticated clients', async (t) => {
  const baseUrl = await startTestServer(t);

  for (const status of ['all', 'inactive', 'discontinued']) {
    const response = await fetch(`${baseUrl}/api/products?status=${status}`);
    const body = await response.json();
    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  }
});
