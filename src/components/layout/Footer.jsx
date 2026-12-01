import React from "react";
import { footerLinks, languageOptions } from "../../utils";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-legal">
        <div className="legal-links" aria-label="Legal links">
          {footerLinks.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="mailto:huytackebong2004@gmail.com">Support: huytackebong2004@gmail.com</a>
        </div>
        <p>Copyright © 2026 Lee Anh Huy All rights reserved.</p>
      </div>

      <label className="language-switcher">
        <span>Language</span>
        <select defaultValue="EN" aria-label="Language switcher">
          {languageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </footer>
  );
}
