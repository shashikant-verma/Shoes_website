const test = require('node:test');
const assert = require('node:assert/strict');
const { buildDateMatchQuery } = require('./analyticsController');

test('builds inclusive UTC bounds for custom date-only filters', () => {
  const match = buildDateMatchQuery(undefined, '2025-03-10', '2025-03-12');
  assert.equal(match.createdAt.$gte.toISOString(), '2025-03-10T00:00:00.000Z');
  assert.equal(match.createdAt.$lte.toISOString(), '2025-03-12T23:59:59.999Z');
});

test('keeps unbounded date filters empty', () => {
  assert.deepEqual(buildDateMatchQuery(undefined, '', ''), {});
});
