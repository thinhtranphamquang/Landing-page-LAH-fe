import React from "react";
import { footerLinks } from "../../utils";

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
      {/* Language switcher removed until translations exist; languageOptions and its CSS stay for that work. */}
    </footer>
  );
}
