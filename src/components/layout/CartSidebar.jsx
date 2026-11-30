import { formatPrice } from "../../utils/money";
import React, { useEffect } from "react";
import { useCart } from "../../context";
import { CartRemovedNotice } from "./CartRemovedNotice";


function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5.5 7h13M10 10.5v6M14 10.5v6M8 7l.7 12h6.6L16 7M9.5 7l.6-2h3.8l.6 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CartSidebar() {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    increaseItem,
    decreaseItem,
    removeItem,
    closeCart,
  } = useCart();

  const handleCheckout = () => {
    closeCart();
    window.location.href = "/store/checkout";
  };

  useEffect(() => {
    document.body.style.overflow = isCartOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  if (!isCartOpen) {
    return null;
  }

  const itemLabel = itemCount === 1 ? "1 item" : `${itemCount} items`;

  return (
    <div className="cart-sidebar-layer" role="presentation">
      <button className="cart-backdrop" type="button" aria-label="Close cart" onClick={closeCart} />

      <aside className="cart-sidebar" aria-label="Shopping cart" aria-modal="true" role="dialog">
        <header className="cart-sidebar-header">
          <div>
            <h2>Your cart</h2>
            <p>{itemLabel}</p>
          </div>
          <button className="cart-close-button" type="button" aria-label="Close cart" onClick={closeCart}>
            X
          </button>
        </header>

        <div className="cart-sidebar-body">
          <CartRemovedNotice />
          {items.length ? (
            items.map((item) => (
              <article className="cart-line-item" key={item.id}>
                <img src={item.imageUrl} alt={`${item.title} ${item.type}`} loading="lazy" />

                <div className="cart-line-main">
                  <div className="cart-line-heading">
                    <div>
                      <h3>
                        {item.title} {item.type}
                      </h3>
                      {item.shipsOn ? <p>{item.deliveryType === "DIGITAL" ? "Delivery" : "Ships on"}: {item.shipsOn}</p> : null}
                    </div>
                    <span>{formatPrice(item.price)}</span>
                  </div>

                  <p className="cart-line-note">{item.availabilityNote}</p>

                  <div className="cart-line-actions">
                    {item.deliveryType === "DIGITAL" ? (
                      <span>1 download</span>
                    ) : (
                      <div className="cart-quantity-controls" aria-label={`${item.title} quantity`}>
                        <button type="button" aria-label="Decrease quantity" onClick={() => decreaseItem(item.id)}>
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" onClick={() => increaseItem(item.id)}>
                          +
                        </button>
                      </div>
                    )}

                    <button
                      className="cart-remove-button"
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeItem(item.id)}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p className="cart-empty-state">Your cart is empty.</p>
          )}
        </div>

        <footer className="cart-sidebar-footer">
          <div className="cart-subtotal-row">
            <span>Subtotal:</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <p>Prices and availability checked at checkout</p>
          <button className="cart-checkout-button" type="button" disabled={!items.length} onClick={handleCheckout}>
            Checkout
          </button>
        </footer>
      </aside>
    </div>
  );
}
