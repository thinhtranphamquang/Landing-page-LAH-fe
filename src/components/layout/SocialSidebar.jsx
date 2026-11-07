import React from "react";
import { SocialIcon } from "../elements";
import { socialLinks } from "../../utils";

export function SocialSidebar() {
  return (
    <aside className="social-sidebar" aria-label="Artist social links">
      <ul className="social-list">
        {socialLinks.filter(item => /^https?:\/\//.test(item.href)).map((item) => (
          <li key={item.label}>
            <a className="social-link" href={item.href} aria-label={item.label}>
              <SocialIcon type={item.icon} />
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
