import { CommerceLayout } from '../components/layout/CommerceLayout';
import React, { useEffect, useState } from "react";
import { CookieBanner } from "../components/elements";
import { Footer } from "../components/layout/Footer";
import { StoreNavbar } from "../components/layout/StoreNavbar";
import { useCart } from "../context";
import { quoteCheckout } from "../services/checkoutService";
import { formatPrice } from "../utils/money";

export function CheckoutPage() {
  const { items, itemCount, removeItem } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ cartKey: "", loading: true });
  const cartKey = JSON.stringify(items.map(item => [item.id, item.quantity]));
  useEffect(() => {
    let active = true;
    setState({ cartKey, loading: true });
    if (!items.length) { setState({ cartKey, loading: false }); return; }
    quoteCheckout(items).then(result => { if (active) setState({ cartKey, loading: false, ...result }); });
    return () => { active = false; };
  }, [cartKey, attempt]);
  const current = state.cartKey === cartKey ? state : { loading: true };
  const quote = current.ok ? current.quote : null;
  return (
    <div className="page-shell theme-store checkout-page">
      <StoreNavbar />
      <main className="checkout-main">
        <section className="checkout-contact-panel" aria-labelledby="checkout-contact-title">
          <div className="checkout-brand-lockup" aria-label="LAH Official Store"><span>LAH</span><small>Official Store</small></div>
          <header className="checkout-section-header"><p className="section-index">Order review</p><h1 id="checkout-contact-title">C H E C K O U T</h1></header>
          <p className="checkout-digital-note" role="status">Checkout is not open yet. You can review your cart; no order or payment has been created.</p>
          {current.loading && items.length > 0 && <p role="status">Checking latest prices and availability…</p>}
          {!current.loading && current.message && <div role="alert">
            <p className="checkout-error">{current.message}</p>
            {current.unavailableIds?.map(id => <button key={id} className="checkout-continue-button" onClick={() => removeItem(id)}>Remove {items.find(item => item.id === id)?.title || id}</button>)}
            <button className="checkout-continue-button" onClick={() => setAttempt(value => value + 1)}>Check again</button>
          </div>}
          {quote && <section className="checkout-payment-panel" aria-labelledby="checkout-payment-title">
            <h2 id="checkout-payment-title">Payment &amp; delivery</h2>
            <p>Currency: VND · Payment method: MoMo</p>
            {quote.requiresDigitalDelivery && <p>Digital products: PDF delivery by email after confirmed payment, with a YouTube link when included. Digital delivery is not open yet.</p>}
            {quote.requiresShipping && <p>Physical products: delivery within Vietnam only. Shipping fees have not been set; the final total is not available yet.</p>}
            <button className="checkout-continue-button" disabled>Payment not available yet</button>
            <button className="checkout-continue-button" onClick={() => setAttempt(value => value + 1)}>Refresh prices</button>
          </section>}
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
            <div><span>Subtotal</span><strong>{formatPrice(quote?.subtotal)}</strong></div>
            {quote?.requiresShipping && <div><span>Shipping</span><strong>To be confirmed</strong></div>}
            <div className="checkout-total-row"><span>Total</span><strong>{quote?.requiresShipping ? "To be confirmed" : formatPrice(quote?.total)}</strong></div>
          </div>
        </aside>
      </main>
      <Footer /><CookieBanner />
    </div>
  );
}

export default function CheckoutRoute() { return <CommerceLayout><CheckoutPage /></CommerceLayout>; }
