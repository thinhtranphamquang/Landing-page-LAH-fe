import { useEffect, useState } from "react";

const COOKIE_CONSENT_KEY = "lah-cookie-consent";

export function useCookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const savedValue = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    setIsVisible(!savedValue);
  }, []);

  const saveChoice = (choice) => {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    setIsVisible(false);
  };

  return {
    isVisible,
    acceptCookies: () => saveChoice("accepted"),
    openChoices: () => saveChoice("preferences"),
  };
}
