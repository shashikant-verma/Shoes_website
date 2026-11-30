const test = require('node:test');
const assert = require('node:assert/strict');
const { parseOrderQuantity } = require('./orderInventory');

test('accepts only positive safe integer order quantities', () => {
  assert.equal(parseOrderQuantity(2), 2);
  assert.equal(parseOrderQuantity('3'), 3);
  assert.equal(parseOrderQuantity(0), null);
  assert.equal(parseOrderQuantity(-1), null);
  assert.equal(parseOrderQuantity(1.5), null);
  assert.equal(parseOrderQuantity('not-a-number'), null);
  assert.equal(parseOrderQuantity(Number.MAX_SAFE_INTEGER + 1), null);
});
