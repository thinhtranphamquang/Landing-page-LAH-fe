import React from "react";
import sepayLogo from "../../assets/payment/sepay.svg";
import vietqrLogo from "../../assets/payment/vietqr.svg";

// Sources are noted inside each SVG: SePay from sepay.vn/brand-assets.html, VietQR from Wikimedia Commons (CC0 redraw of the NAPAS mark).
// Brand logos are only shown to say which payment method a tile is; they are not restyled.
const OFFICIAL_LOGOS = { SEPAY: sepayLogo, VIETQR: vietqrLogo };

export const hasPaymentLogo = id => Boolean(OFFICIAL_LOGOS[id]);

function QrGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M3 3h8v8H3V3Zm2 2v4h4V5H5Zm8-2h8v8h-8V3Zm2 2v4h4V5h-4ZM3 13h8v8H3v-8Zm2 2v4h4v-4H5Zm1-9h2v2H6V6Zm10 0h2v2h-2V6ZM6 16h2v2H6v-2Zm7-3h2v2h-2v-2Zm2 2h2v2h-2v-2Zm2-2h4v2h-2v2h-2v-4Zm-4 4h2v4h-2v-4Zm4 2h4v2h-4v-2Zm2-2h2v2h-2v-2Z" />
    </svg>
  );
}

// Decorative: the tile's text label names the method for screen readers.
export function PaymentMethodLogo({ id }) {
  const src = OFFICIAL_LOGOS[id];
  if (src) return <img className="checkout-method-logo" src={src} alt="" width="120" height="34" />;
  return <span className="checkout-method-logo checkout-method-logo--glyph"><QrGlyph /></span>;
}
