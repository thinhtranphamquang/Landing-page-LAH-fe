import React, { useMemo, useState } from "react";
import { CookieBanner } from "../components/elements";
import { Footer, StoreNavbar } from "../components/layout";
import { useCart } from "../context";
import { submitCheckout } from "../services/checkoutService";

const paymentMethods = [
  { id: "momo", label: "MoMo", detail: "Local wallet" },
  { id: "vietqr", label: "VietQR", detail: "Bank transfer" },
  { id: "card", label: "Credit card", detail: "Visa / Mastercard" },
  { id: "paypal", label: "PayPal", detail: "International" },
];

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function CheckoutPage() {
  const { items, itemCount, subtotal } = useCart();
  const [formValues, setFormValues] = useState({
    email: "",
    firstName: "",
    lastName: "",
  });
  const [emailError, setEmailError] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState("momo");
  const [checkoutStatus, setCheckoutStatus] = useState({ message: "", error: false, submitting: false });

  const total = useMemo(() => subtotal, [subtotal]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
    if (name === "email") {
      setEmailError("");
    }
  };

  const handleContinue = (event) => {
    event.preventDefault();

    if (!isValidEmail(formValues.email.trim())) {
      setEmailError("Please enter a valid email address.");
      setShowPayment(false);
      return;
    }

    setEmailError("");
    setShowPayment(true);
  };

  const handlePaymentSubmit = async () => {
    if (!items.length) {
      setCheckoutStatus({ message: "Your cart is empty.", error: true, submitting: false });
      return;
    }

    setCheckoutStatus({ message: "", error: false, submitting: true });
    const result = await submitCheckout({
      customer: {
        email: formValues.email.trim(),
        firstName: formValues.firstName.trim(),
        lastName: formValues.lastName.trim(),
      },
      items,
      paymentMethod: selectedPayment,
      total,
    });

    setCheckoutStatus({
      message: result.message,
      error: !result.ok,
      submitting: false,
    });
  };

  return (
    <div className="page-shell theme-store checkout-page">
      <StoreNavbar />

      <main className="checkout-main">
        <section className="checkout-contact-panel" aria-labelledby="checkout-contact-title">
          <div className="checkout-brand-lockup" aria-label="LAH Official Store">
            <span>LAH</span>
            <small>Official Digital Store</small>
          </div>

          <form className="checkout-form" onSubmit={handleContinue} noValidate>
            <header className="checkout-section-header">
              <p className="section-index">Digital delivery</p>
              <h1 id="checkout-contact-title">C O N T A C T</h1>
            </header>

            <label className="checkout-field">
              <span>Email *</span>
              <input
                type="email"
                name="email"
                value={formValues.email}
                onChange={handleFieldChange}
                placeholder="you@example.com"
                aria-invalid={emailError ? "true" : "false"}
                aria-describedby={emailError ? "checkout-email-error" : "checkout-delivery-note"}
                required
              />
            </label>
            {emailError ? (
              <p className="checkout-error" id="checkout-email-error">
                {emailError}
              </p>
            ) : null}

            <div className="checkout-name-grid">
              <label className="checkout-field">
                <span>First Name</span>
                <input
                  type="text"
                  name="firstName"
                  value={formValues.firstName}
                  onChange={handleFieldChange}
                  placeholder="First name"
                />
              </label>

              <label className="checkout-field">
                <span>Last Name</span>
                <input
                  type="text"
                  name="lastName"
                  value={formValues.lastName}
                  onChange={handleFieldChange}
                  placeholder="Last name"
                />
              </label>
            </div>

            <p className="checkout-digital-note" id="checkout-delivery-note">
              Digital products will be sent directly to your email after successful payment.
            </p>

            <button className="checkout-continue-button" type="submit">
              Continue to payment
            </button>
          </form>

          {showPayment ? (
            <section className="checkout-payment-panel" aria-labelledby="checkout-payment-title">
              <header>
                <h2 id="checkout-payment-title">Payment</h2>
                <p>All transactions are secure and encrypted.</p>
              </header>

              <div className="payment-method-list">
                {paymentMethods.map((method) => (
                  <label className="payment-method" key={method.id}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={selectedPayment === method.id}
                      onChange={() => setSelectedPayment(method.id)}
                    />
                    <span>
                      <strong>{method.label}</strong>
                      <small>{method.detail}</small>
                    </span>
                  </label>
                ))}
              </div>

              {selectedPayment === "card" ? (
                <div className="card-payment-fields" aria-label="Credit card details">
                  <label className="checkout-field">
                    <span>Card number</span>
                    <input type="text" inputMode="numeric" placeholder="Card number" />
                  </label>
                  <div className="checkout-name-grid">
                    <label className="checkout-field">
                      <span>Expiration date</span>
                      <input type="text" placeholder="MM / YY" />
                    </label>
                    <label className="checkout-field">
                      <span>Security code</span>
                      <input type="text" inputMode="numeric" placeholder="CVV" />
                    </label>
                  </div>
                  <label className="checkout-field">
                    <span>Name on card</span>
                    <input type="text" placeholder="Name on card" />
                  </label>
                </div>
              ) : null}

              <button className="checkout-continue-button" type="button" onClick={handlePaymentSubmit}>
                {checkoutStatus.submitting ? "Processing..." : "Complete payment"}
              </button>
              {checkoutStatus.message ? (
                <p className={`checkout-status${checkoutStatus.error ? " is-error" : ""}`}>
                  {checkoutStatus.message}
                </p>
              ) : null}
            </section>
          ) : null}
        </section>

        <aside className="checkout-summary-panel" aria-labelledby="checkout-summary-title">
          <header className="checkout-section-header">
            <p className="section-index">{itemCount ? `${itemCount} item${itemCount > 1 ? "s" : ""}` : "Cart"}</p>
            <h2 id="checkout-summary-title">Y O U R&nbsp;&nbsp;O R D E R</h2>
          </header>

          <div className="checkout-order-list">
            {items.length ? (
              items.map((item) => (
                <article className="checkout-order-item" key={item.id}>
                  <div className="checkout-order-thumb">
                    <img src={item.imageUrl} alt={`${item.title} ${item.type}`} loading="lazy" />
                    <span>{item.quantity}</span>
                  </div>
                  <div>
                    <h3>
                      {item.title} {item.type}
                    </h3>
                  </div>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </article>
              ))
            ) : (
              <div className="checkout-empty-order">
                <p>Your cart is empty.</p>
                <a href="/store">Back to Store</a>
              </div>
            )}
          </div>

          <div className="checkout-total-box">
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="checkout-total-row">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>
          </div>
        </aside>
      </main>

      <Footer />
      <CookieBanner />
    </div>
  );
}
