import React from "react";
import { navItems } from "../../utils";

export function Header({
  isNavOpen,
  onToggleNav,
  onNavigate,
  brandHref = "#intro",
  linkBuilder = (id) => `#${id}`,
}) {
  return (
    <>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={isNavOpen}
        aria-controls="primary-navigation"
        aria-label="Toggle navigation menu"
        onClick={onToggleNav}
      >
        <span />
        <span />
      </button>

      <aside className="site-sidebar">
        <a className="brand-mark" href={brandHref} aria-label="Back to intro section" onClick={onNavigate}>
          <span>LAH</span>
        </a>
        <nav className="site-nav" aria-label="Primary">
          <ul id="primary-navigation" className="nav-list">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={linkBuilder(item.id)} onClick={onNavigate}>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
