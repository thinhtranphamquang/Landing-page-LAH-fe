import { CommerceLayout } from '../components/layout/CommerceLayout';
import React, { useEffect, useRef, useState } from "react";
import { CookieBanner } from "../components/elements";
import { VietQrPayment } from "../components/elements/VietQrPayment";
import { Footer } from "../components/layout/Footer";
import { StoreNavbar } from "../components/layout/StoreNavbar";
import { useCart } from "../context";
import { getOrderStatus, quoteCheckout, submitCheckout } from "../services/checkoutService";
import { attemptKey, clearPendingOrder, isFinalStatus, loadPendingOrder, POLL_INTERVAL_MS, resetAttempt, savePendingOrder, shouldPoll } from "../utils/checkoutSession";
import { formatPrice } from "../utils/money";

const session = () => { try { return window.sessionStorage; } catch { return null; } };
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const RESULT_COPY = {
  PAID: ["Payment received", "Thank you! We are emailing your download links now. Check your inbox (and spam folder) in a few minutes."],
  FULFILLED: ["Payment received", "Thank you! Your download links have been emailed. Check your inbox (and spam folder)."],
  NEEDS_REVIEW: ["We received a payment that needs a quick check", "The amount or timing did not match this order exactly. Our team will review it and email you. Please do not pay again."],
  EXPIRED: ["This QR code has expired", "If you already paid, please do not pay again: we will email your products as soon as the payment is confirmed. Otherwise you can start a new payment."],
  PAYMENT_INIT_FAILED: ["Payment could not start", "No money was taken. Please try again."],
  REFUNDED: ["Order refunded", "This order was refunded."],
  CANCELLED: ["Order cancelled", "This order was cancelled."],
};

function useOrderStatus(pending, onFinal) {
  const [status, setStatus] = useState(pending?.order.status ?? null);
  const finalRef = useRef(onFinal);
  finalRef.current = onFinal;
  useEffect(() => {
    if (!pending) return undefined;
    let active = true, timer = 0;
    const started = Date.now();
    let expiredAt;
    setStatus(pending.order.status);
    const tick = async () => {
      if (!active) return;
      if (document.hidden) { timer = window.setTimeout(tick, POLL_INTERVAL_MS); return; }
      const result = await getOrderStatus(pending.order.orderId, pending.token);
      if (!active) return;
      let latest = 'PENDING_PAYMENT';
      if (result.ok) {
        latest = result.status;
        setStatus(latest);
        if (latest === 'EXPIRED' && expiredAt === undefined) expiredAt = Date.now();
        if (isFinalStatus(latest)) { finalRef.current(latest); return; }
      } else if (result.code === 'ORDER_NOT_FOUND') { finalRef.current('ORDER_NOT_FOUND'); return; }
      if (shouldPoll({ status: latest, hidden: false, startedAt: started, now: Date.now(), expiredAt })) timer = window.setTimeout(tick, POLL_INTERVAL_MS);
      else if (['PAID', 'EXPIRED'].includes(latest)) finalRef.current(latest);
    };
    timer = window.setTimeout(tick, POLL_INTERVAL_MS);
    const resume = () => { if (!document.hidden) { window.clearTimeout(timer); void tick(); } };
    document.addEventListener('visibilitychange', resume);
    return () => { active = false; window.clearTimeout(timer); document.removeEventListener('visibilitychange', resume); };
  }, [pending]);
  return status;
}

export function CheckoutPage() {
  const { items, itemCount, removeItem, clearCart } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ cartKey: "", loading: true });
  const [form, setForm] = useState({ email: "", confirmEmail: "", fullName: "", acceptTerms: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [result, setResult] = useState(null);
  const [method, setMethod] = useState("");
  const cartKey = JSON.stringify(items.map(item => [item.id, item.quantity]));
  const [pending, setPending] = useState(() => (session() ? loadPendingOrder(session(), cartKey) : null));
  const status = useOrderStatus(pending, final => {
    if (final === 'ORDER_NOT_FOUND') { clearPendingOrder(session()); setPending(null); return; }
    setResult({ status: final, orderCode: pending?.order.orderCode });
    if (['PAID', 'FULFILLED', 'NEEDS_REVIEW'].includes(final)) clearCart();
    clearPendingOrder(session()); setPending(null);
  });
  const paidNow = pending && ['PAID', 'FULFILLED'].includes(status);
  useEffect(() => { if (paidNow) clearCart(); }, [paidNow]);
  useEffect(() => {
    let active = true;
    setState({ cartKey, loading: true });
    if (!items.length) { setState({ cartKey, loading: false }); return; }
    quoteCheckout(items).then(quote => { if (active) setState({ cartKey, loading: false, ...quote }); });
    return () => { active = false; };
  }, [cartKey, attempt]);
  const current = state.cartKey === cartKey ? state : { loading: true };
  const quote = current.ok ? current.quote : null;
  const methods = quote?.paymentMethods || [];
  const chosenMethod = methods.some(m => m.id === method) ? method : methods[0]?.id;
  const chosenLabel = methods.find(m => m.id === chosenMethod)?.label || "QR";

  const validate = () => {
    const next = {};
    if (!EMAIL.test(form.email.trim()) || form.email.trim().length > 254) next.email = "Enter a valid email address.";
    if (form.confirmEmail.trim().toLowerCase() !== form.email.trim().toLowerCase()) next.confirmEmail = "Emails do not match.";
    if (!form.fullName.trim() || form.fullName.trim().length > 120 || /[<>]/.test(form.fullName)) next.fullName = "Enter your name (up to 120 characters).";
    if (!form.acceptTerms) next.acceptTerms = "Please confirm to continue.";
    setErrors(next);
    return !Object.keys(next).length;
  };
  const submit = async event => {
    event.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true); setSubmitError(null);
    const storage = session();
    const key = storage ? attemptKey(storage, `${cartKey}|${chosenMethod}`) : crypto.randomUUID();
    const response = await submitCheckout({ items, customer: { email: form.email, fullName: form.fullName }, idempotencyKey: key, paymentMethod: chosenMethod });
    setSubmitting(false);
    if (!response.ok) {
      if (storage && ['QR_UNAVAILABLE', 'INVALID_RESPONSE'].includes(response.code)) resetAttempt(storage);
      setSubmitError(response); if (response.code === 'CART_CHANGED') setAttempt(value => value + 1); return;
    }
    if (storage) savePendingOrder(storage, cartKey, key, response.order);
    setPending({ token: key, order: response.order });
  };
  const field = (name, label, type = "text", autoComplete) => (
    <label className="checkout-field">
      <span>{label}</span>
      <input name={name} type={type} autoComplete={autoComplete} value={form[name]} disabled={submitting} aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-error` : undefined} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} />
      {errors[name] && <p className="checkout-error" id={`${name}-error`}>{errors[name]}</p>}
    </label>
  );

  const canPay = quote?.checkoutAvailable && !pending && !result;
  return (
    <div className="page-shell theme-store checkout-page">
      <StoreNavbar />
      <main className="checkout-main">
        <section className="checkout-contact-panel" aria-labelledby="checkout-contact-title">
          <div className="checkout-brand-lockup" aria-label="LAH Official Store"><span>LAH</span><small>Official Store</small></div>
          <header className="checkout-section-header"><p className="section-index">{pending ? `Order ${pending.order.orderCode}` : "Checkout"}</p><h1 id="checkout-contact-title">C H E C K O U T</h1></header>
          {result && <div className="checkout-payment-panel" role="status" aria-live="polite">
            <h2>{(RESULT_COPY[result.status] || RESULT_COPY.PAYMENT_INIT_FAILED)[0]}</h2>
            <p>{(RESULT_COPY[result.status] || RESULT_COPY.PAYMENT_INIT_FAILED)[1]}</p>
            {result.orderCode && <p>Order code: <strong>{result.orderCode}</strong></p>}
            {['EXPIRED', 'PAYMENT_INIT_FAILED'].includes(result.status) && items.length > 0 && <button type="button" className="checkout-continue-button" onClick={() => { setResult(null); setAttempt(v => v + 1); }}>Start a new payment</button>}
          </div>}
          {pending && !result && (['PAID', 'FULFILLED', 'EXPIRED'].includes(status) ? <div className="checkout-payment-panel" role="status" aria-live="polite">
            <h2>{RESULT_COPY[status][0]}</h2><p>{RESULT_COPY[status][1]}</p><p>Order code: <strong>{pending.order.orderCode}</strong></p>
            {status === 'EXPIRED' && <>
              <p>This page keeps checking for a few more minutes.</p>
              <button type="button" className="checkout-continue-button" onClick={() => { clearPendingOrder(session()); setPending(null); setAttempt(v => v + 1); }}>I have not paid — start a new payment</button>
            </>}
          </div> : <VietQrPayment order={pending.order} status={status} />)}
          {!pending && !result && <>
            {current.loading && items.length > 0 && <p role="status">Checking latest prices and availability…</p>}
            {!current.loading && current.message && <div role="alert">
              <p className="checkout-error">{current.message}</p>
              {current.unavailableIds?.map(id => <button key={id} className="checkout-continue-button" onClick={() => removeItem(id)}>Remove {items.find(item => item.id === id)?.title || id}</button>)}
              <button className="checkout-continue-button" onClick={() => setAttempt(value => value + 1)}>Check again</button>
            </div>}
            {quote && !quote.checkoutAvailable && <p className="checkout-digital-note" role="status">
              {quote.blockers.includes('PHYSICAL_NOT_SUPPORTED') ? "Only digital products can be bought online right now. Remove physical items to continue."
                : "Checkout is not open yet. You can review your cart; no order or payment has been created."}
            </p>}
            {canPay && <form className="checkout-form" onSubmit={submit} noValidate aria-labelledby="checkout-details-title">
              <h2 id="checkout-details-title" className="sr-only">Your details</h2>
              <p className="checkout-digital-note">Digital products are delivered by email after your bank transfer is confirmed. Use an email address you can open now.</p>
              {methods.length > 1 && <fieldset className="checkout-methods" disabled={submitting}>
                <legend>Payment method</legend>
                {methods.map(m => <label key={m.id} className="checkout-method">
                  <input type="radio" name="paymentMethod" value={m.id} checked={chosenMethod === m.id} onChange={() => setMethod(m.id)} />
                  <span><strong>{m.label}</strong><small>Bank transfer by QR code</small></span>
                </label>)}
              </fieldset>}
              {field("email", "Email", "email", "email")}
              {field("confirmEmail", "Confirm email", "email", "email")}
              {field("fullName", "Full name", "text", "name")}
              <label className="checkout-consent">
                <input type="checkbox" checked={form.acceptTerms} disabled={submitting} aria-invalid={!!errors.acceptTerms}
                  onChange={e => setForm(f => ({ ...f, acceptTerms: e.target.checked }))} />
                <span>I understand these are digital products delivered by email, and the download links are for my personal use.</span>
              </label>
              {errors.acceptTerms && <p className="checkout-error">{errors.acceptTerms}</p>}
              {submitError && <div role="alert">
                <p className="checkout-error">{submitError.message}</p>
                {submitError.unavailableIds?.map(id => <button type="button" key={id} className="checkout-continue-button" onClick={() => removeItem(id)}>Remove {items.find(item => item.id === id)?.title || id}</button>)}
              </div>}
              <button type="submit" className="checkout-continue-button" disabled={submitting}>{submitting ? `Creating ${chosenLabel} payment…` : `Pay ${formatPrice(quote.total)} with ${chosenLabel}`}</button>
            </form>}
            {quote && <button type="button" className="checkout-continue-button" onClick={() => setAttempt(value => value + 1)}>Refresh prices</button>}
          </>}
          <a href="/store">Back to Store</a>
        </section>
        <aside className="checkout-summary-panel" aria-labelledby="checkout-summary-title">
          <header className="checkout-section-header"><p className="section-index">{itemCount} item{itemCount === 1 ? "" : "s"}</p><h2 id="checkout-summary-title">Y O U R&nbsp;&nbsp;C A R T</h2></header>
          <div className="checkout-order-list">
            {items.length ? (quote?.items || items).map(item => <article className="checkout-order-item" key={item.id}>
              <div className="checkout-order-thumb"><img src={item.imageUrl} alt={item.title} loading="lazy" /><span>{item.quantity}</span></div>
              <div><h3>{item.title} {item.type}</h3></div>
              <strong>{quote ? formatPrice(item.lineTotal) : "—"}</strong>
            </article>) : <div className="checkout-empty-order"><p>Your cart is empty.</p><a href="/store">Back to Store</a></div>}
          </div>
          <div className="checkout-total-box">
            <div><span>Subtotal</span><strong>{formatPrice(pending ? pending.order.amount : quote?.subtotal)}</strong></div>
            <div className="checkout-total-row"><span>Total</span><strong>{pending ? formatPrice(pending.order.amount) : quote?.requiresShipping ? "—" : formatPrice(quote?.total)}</strong></div>
          </div>
        </aside>
      </main>
      <Footer /><CookieBanner />
    </div>
  );
}

export default function CheckoutRoute() { return <CommerceLayout><CheckoutPage /></CommerceLayout>; }
