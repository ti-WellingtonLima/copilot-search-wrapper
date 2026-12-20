import test from 'node:test';
import assert from 'node:assert/strict';
import { createLimiter } from '../server/limits.js';

test('per hour quota and concurrent quota', () => {
  const limiter = createLimiter({ perHour: 2, total: 3, concurrent: 1 });
  const first = limiter.tryAcquire('a', 10000);
  assert.equal(first.ok, true);
  assert.equal(limiter.tryAcquire('b', 10001).status, 429);
  first.release();
  assert.equal(limiter.tryAcquire('a', 10002).ok, true);
  assert.equal(limiter.tryAcquire('a', 10003).status, 429);
});
test('total quota persists after release', () => {
  const limiter = createLimiter({ perHour: 5, total: 1, concurrent: 2 });
  const first = limiter.tryAcquire('a');
  first.release();
  first.release();
  assert.equal(limiter.snapshot().busy, 0);
  assert.equal(limiter.tryAcquire('b').status, 429);
});
