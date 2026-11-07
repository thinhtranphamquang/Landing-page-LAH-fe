import React from "react";
import { useCookieConsent } from "../../hooks";

export function CookieBanner() {
  const { isVisible, acceptCookies, openChoices } = useCookieConsent();

  if (!isVisible) {
    return null;
  }

  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie preferences">
      <p>
        This site stores preferences in your browser. Embedded videos may use cookies from YouTube.
      </p>
      <div className="cookie-actions">
        <button className="cookie-button is-primary" type="button" onClick={acceptCookies}>
          Got it
        </button>
        <button className="cookie-button" type="button" onClick={openChoices}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
