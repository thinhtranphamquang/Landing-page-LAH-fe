import React from "react";
import { useCart } from "../../context";

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M3.8 5h1.8l1.5 8.1a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19 7.4H7.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="18.5" r="1.3" fill="currentColor" />
      <circle cx="16.5" cy="18.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function StoreNavbar() {
  const { itemCount, openCart } = useCart();

  return (
    <header className="store-navbar" aria-label="Store navigation">
      <a className="store-navbar-brand" href="/store" aria-label="Go to store home">
        <span className="store-navbar-brand-main">LAH</span>
        <span className="store-navbar-brand-sub">OFFICIAL STORE</span>
      </a>

      <button className="store-cart-button" type="button" aria-label={`Open cart, ${itemCount} items`} onClick={openCart}>
        <CartIcon />
        {itemCount > 0 ? <span className="store-cart-count">{itemCount}</span> : null}
      </button>
    </header>
  );
}
