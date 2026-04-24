import React from "react";

export function SocialIcon({ type }) {
  switch (type) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.6 20v-6.3h2.2l.4-2.7h-2.6V9.2c0-.8.2-1.3 1.3-1.3H16V5.5c-.5-.1-1.3-.2-2.2-.2-2.2 0-3.7 1.3-3.7 3.8V11H8v2.7h2.1V20h3.5Z" fill="currentColor" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.4 4c.3 1.5 1.2 2.8 2.7 3.5.8.4 1.7.6 2.5.6v2.8c-1.3 0-2.6-.3-3.7-.9v5.6c0 2.8-2.2 4.8-5 4.8s-5-2-5-4.8 2.2-4.8 5-4.8c.2 0 .4 0 .6.1v2.9c-.2-.1-.4-.1-.6-.1-1.2 0-2.1.8-2.1 1.9s.9 1.9 2.1 1.9 2.1-.8 2.1-1.9V4h3.4Z" fill="currentColor" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.6 7.2c-.2-.9-.9-1.6-1.8-1.8C17.1 5 12 5 12 5s-5.1 0-6.8.4c-.9.2-1.6.9-1.8 1.8C3 8.9 3 12 3 12s0 3.1.4 4.8c.2.9.9 1.6 1.8 1.8 1.7.4 6.8.4 6.8.4s5.1 0 6.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10.2 15.4V8.6l5.7 3.4-5.7 3.4Z" fill="currentColor" />
        </svg>
      );
    case "spotify":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 10.1c2.6-.8 5.5-.7 8 .5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.8 13c2-.6 4.2-.5 6 .4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9.7 15.6c1.3-.4 2.7-.3 3.8.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "applemusic":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16.8 5.2v9.5a2.7 2.7 0 1 1-1.8-2.5V8.4l-5.8 1.1v7.1a2.7 2.7 0 1 1-1.8-2.5V7.1l9.4-1.9Z" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}
