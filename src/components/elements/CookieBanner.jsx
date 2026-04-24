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
        We use cookies to improve the artist site experience and keep language, media, and store
        preferences in sync.
      </p>
      <div className="cookie-actions">
        <button className="cookie-button is-primary" type="button" onClick={acceptCookies}>
          承諾する
        </button>
        <button className="cookie-button" type="button" onClick={openChoices}>
          Cookie Choices
        </button>
      </div>
    </div>
  );
}
