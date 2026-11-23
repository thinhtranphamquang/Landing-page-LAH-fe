import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attemptKey, loadPendingOrder, savePendingOrder, clearPendingOrder, isFinalStatus, shouldPoll, POLL_LIMIT_MS} from './checkoutSession.js';

const memory = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m}; };
const ORDER = {orderId: 'o1', orderCode: 'LAH0123456789', amount: 1, expiresAt: '2026-11-30T10:00:00.000Z'};

test('attemptKey is stable for the same cart and new for a different cart', () => {
  const s = memory();
  const a = attemptKey(s, 'cart-A', () => 'k1');
  assert.equal(attemptKey(s, 'cart-A', () => 'k2'), a);
  assert.equal(attemptKey(s, 'cart-B', () => 'k3'), 'k3');
  assert.equal(attemptKey(s, 'cart-A', () => 'k4'), 'k4');
});

test('pending order survives reload for the same cart only; corrupt or throwing storage is ignored', () => {
  const s = memory();
  savePendingOrder(s, 'cart-A', 'tok', ORDER);
  assert.deepEqual(loadPendingOrder(s, 'cart-A'), {token: 'tok', order: ORDER});
  assert.equal(loadPendingOrder(s, 'cart-B'), null);
  clearPendingOrder(s); assert.equal(loadPendingOrder(s, 'cart-A'), null);
  s.setItem('lah-checkout-order', '{bad'); assert.equal(loadPendingOrder(s, 'cart-A'), null);
  const broken = {getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); }};
  assert.equal(loadPendingOrder(broken, 'cart-A'), null);
  assert.doesNotThrow(() => savePendingOrder(broken, 'cart-A', 't', ORDER));
  assert.equal(typeof attemptKey(broken, 'cart-A', () => 'k'), 'string');
});

test('polling stops on final statuses, hidden tabs and after the time limit', () => {
  for (const s of ['FULFILLED', 'PAYMENT_INIT_FAILED', 'NEEDS_REVIEW', 'REFUNDED', 'CANCELLED']) assert.equal(isFinalStatus(s), true, s);
  assert.equal(isFinalStatus('PENDING_PAYMENT'), false);
  assert.equal(shouldPoll({status: 'PENDING_PAYMENT', hidden: false, startedAt: 0, now: 1000}), true);
  assert.equal(shouldPoll({status: 'PENDING_PAYMENT', hidden: true, startedAt: 0, now: 1000}), false);
  assert.equal(shouldPoll({status: 'CANCELLED', hidden: false, startedAt: 0, now: 1000}), false);
  assert.equal(shouldPoll({status: 'PENDING_PAYMENT', hidden: false, startedAt: 0, now: POLL_LIMIT_MS + 1}), false);
});

test('fix: resetAttempt makes the next submit use a new Idempotency-Key for the same cart', async () => {
  const {resetAttempt} = await import('./checkoutSession.js');
  const s = memory();
  assert.equal(attemptKey(s, 'cart-A', () => 'k1'), 'k1');
  resetAttempt(s);
  assert.equal(attemptKey(s, 'cart-A', () => 'k2'), 'k2');
  assert.doesNotThrow(() => resetAttempt({removeItem() { throw new Error('blocked'); }}));
});

test('fix: polling continues after EXPIRED for a grace window and after PAID until delivery is confirmed', async () => {
  const {EXPIRED_GRACE_MS} = await import('./checkoutSession.js');
  assert.equal(shouldPoll({status: 'EXPIRED', hidden: false, startedAt: 0, now: 60_000, expiredAt: 30_000}), true);
  assert.equal(shouldPoll({status: 'EXPIRED', hidden: false, startedAt: 0, now: 30_000 + EXPIRED_GRACE_MS + 1, expiredAt: 30_000}), false);
  assert.equal(shouldPoll({status: 'PAID', hidden: false, startedAt: 0, now: 60_000}), true);
  assert.equal(shouldPoll({status: 'FULFILLED', hidden: false, startedAt: 0, now: 60_000}), false);
  assert.equal(isFinalStatus('PAID'), false); assert.equal(isFinalStatus('EXPIRED'), false);
});
