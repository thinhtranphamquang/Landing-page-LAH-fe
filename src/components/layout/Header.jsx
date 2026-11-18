import React, { useEffect, useRef } from "react";
import { navItems } from "../../utils";

export function Header({
  isNavOpen,
  onToggleNav,
  onNavigate,
  activeSection,
  brandHref = "#intro",
  linkBuilder = (id) => `#${id}`,
}) {
  const toggleRef = useRef(null);
  const sidebarRef = useRef(null);
  const warmVideo = event => {
    if (event.currentTarget.hash === '#video') document.dispatchEvent(new Event('lah:video-intent'));
  };
  const navigate = (event) => {
    warmVideo(event);
    onNavigate();
    if (!isNavOpen) return;
    const hash = event.currentTarget.hash;
    requestAnimationFrame(() => {
      const section = hash && document.getElementById(hash.slice(1));
      if (section) { section.setAttribute("tabindex", "-1"); section.focus({ preventScroll: true }); }
    });
  };
  useEffect(() => {
    if (!isNavOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstLink = sidebarRef.current?.querySelector(".nav-list a");
    firstLink?.focus();
    const closeOnDesktop = () => { if (window.innerWidth > 900) onNavigate(); };
    const onKey = (event) => {
      if (event.key === "Escape") { onNavigate(); toggleRef.current?.focus(); }
      if (event.key !== "Tab") return;
      const controls = [toggleRef.current, ...sidebarRef.current.querySelectorAll("a")];
      const index = controls.indexOf(document.activeElement);
      if ((event.shiftKey && index <= 0) || (!event.shiftKey && index === controls.length - 1)) {
        event.preventDefault();
        controls[event.shiftKey ? controls.length - 1 : 0]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [isNavOpen, onNavigate]);

  return (
    <>
      <button
        className="nav-toggle"
        ref={toggleRef}
        type="button"
        aria-expanded={isNavOpen}
        aria-controls="primary-navigation"
        aria-label={isNavOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={onToggleNav}
      >
        <span />
        <span />
      </button>

      <aside className="site-sidebar" ref={sidebarRef}>
        <a className="brand-mark" href={brandHref} aria-label="Back to intro section" onClick={navigate}>
          <span>LAH</span>
        </a>
        <nav className="site-nav" aria-label="Primary">
          <ul id="primary-navigation" className="nav-list">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={linkBuilder(item.id)} aria-current={activeSection === item.id ? "location" : undefined} onClick={navigate} onPointerEnter={warmVideo} onFocus={warmVideo}>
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
