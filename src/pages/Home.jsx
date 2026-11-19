import React, { useCallback, useState } from "react";
import { CookieBanner } from "../components/elements";
import { Header } from "../components/layout/Header";
import { SocialSidebar } from "../components/layout/SocialSidebar";
import { Intro, Music, News, Newsletter, Store, Video } from "../components/sections";
import { useActiveSection, useSectionSnap } from "../hooks";

export function Home() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const activeSection = useActiveSection();
  const closeNav = useCallback(() => setIsNavOpen(false), []);

  useSectionSnap({ enabled: !isNavOpen });

  return (
    <div className={`page-shell landing-page theme-${activeSection}${isNavOpen ? " is-nav-open" : ""}`}>
      <a className="landing-skip-link" href="#main-content">Skip to content</a>
      <Header
        activeSection={activeSection}
        isNavOpen={isNavOpen}
        onToggleNav={() => setIsNavOpen((open) => !open)}
        onNavigate={closeNav}
      />
      <SocialSidebar />

      <main id="main-content" className="site-main" tabIndex={-1} inert={isNavOpen ? true : undefined}>
        <Intro />
        <News />
        <Music />
        <Video />
        <Newsletter />
        <Store />
      </main>

      <footer className="landing-footer">
        <p>Lee Anh Huy <span>OFFICIAL SITE</span></p>
        <small>© {new Date().getFullYear()} Lee Anh Huy</small>
        <a href="#intro">Back to top <span aria-hidden="true">↑</span></a>
      </footer>
      <CookieBanner />
    </div>
  );
}
