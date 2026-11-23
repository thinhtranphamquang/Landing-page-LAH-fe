// Per-tab checkout state (sessionStorage). Storage can be blocked; everything degrades to "no saved state".
const KEY_STORE = 'lah-checkout-attempt';
const ORDER_STORE = 'lah-checkout-order';
export const POLL_INTERVAL_MS = 4000;
export const POLL_LIMIT_MS = 20 * 60_000;
export const EXPIRED_GRACE_MS = 10 * 60_000;
// PAID keeps polling until the email is confirmed (FULFILLED); EXPIRED keeps polling briefly because a late or lost webhook can still turn it PAID.
const FINAL = new Set(['FULFILLED', 'PAYMENT_INIT_FAILED', 'NEEDS_REVIEW', 'REFUNDED', 'CANCELLED']);

const read = (storage, key) => { try { return JSON.parse(storage.getItem(key)); } catch { return null; } };
const write = (storage, key, value) => { try { storage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } };

// The Idempotency-Key doubles as the order status token, so the same cart re-submitted (double click, reload) reuses one order.
export function attemptKey(storage, cartKey, newKey = () => crypto.randomUUID()) {
  const saved = read(storage, KEY_STORE);
  if (saved?.cartKey === cartKey && typeof saved.key === 'string') return saved.key;
  const key = newKey();
  write(storage, KEY_STORE, { cartKey, key });
  return key;
}

export function savePendingOrder(storage, cartKey, token, order) { write(storage, ORDER_STORE, { cartKey, token, order }); }
export function loadPendingOrder(storage, cartKey) {
  const saved = read(storage, ORDER_STORE);
  return saved?.cartKey === cartKey && typeof saved.token === 'string' && saved.order?.orderId ? { token: saved.token, order: saved.order } : null;
}
// After a failed QR attempt the next submit must create a new order.
export function resetAttempt(storage) {
  try { storage.removeItem(KEY_STORE); } catch { /* storage blocked */ }
}
export function clearPendingOrder(storage) {
  try { storage.removeItem(ORDER_STORE); storage.removeItem(KEY_STORE); } catch { /* storage blocked */ }
}

export const isFinalStatus = status => FINAL.has(status);
export const shouldPoll = ({ status, hidden, startedAt, now, expiredAt }) => !isFinalStatus(status) && !hidden && now - startedAt <= POLL_LIMIT_MS &&
  !(status === 'EXPIRED' && expiredAt !== undefined && now - expiredAt > EXPIRED_GRACE_MS);
