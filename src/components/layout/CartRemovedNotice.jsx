import React from "react";
import { useCart } from "../../context";

// Tells the buyer which products were taken out of their cart because the
// store no longer sells them (deleted or sold out in Admin).
export function CartRemovedNotice() {
  const { removedTitles, dismissRemoved } = useCart();
  if (!removedTitles.length) return null;
  const names = removedTitles.map((title) => `"${title}"`).join(", ");
  const verb = removedTitles.length === 1 ? "is no longer available and was" : "are no longer available and were";
  return (
    <div className="cart-removed-notice" role="status">
      <p>{names} {verb} removed from your cart.</p>
      <button type="button" onClick={dismissRemoved} aria-label="Dismiss notice">×</button>
    </div>
  );
}
