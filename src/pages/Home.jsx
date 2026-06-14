import React, { useState } from "react";
import { CookieBanner } from "../components/elements";
import { Footer, Header, SocialSidebar } from "../components/layout";
import { Intro, Music, News, Newsletter, Store, Video } from "../components/sections";
import { useActiveSection, useSectionSnap } from "../hooks";

export function Home() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const activeSection = useActiveSection();

  useSectionSnap();

  return (
    <div className={`page-shell theme-${activeSection}${isNavOpen ? " is-nav-open" : ""}`}>
      <Header
        isNavOpen={isNavOpen}
        onToggleNav={() => setIsNavOpen((open) => !open)}
        onNavigate={() => setIsNavOpen(false)}
      />
      <SocialSidebar />

      <main className="site-main">
        <Intro />
        <News />
        <Music />
        <Video />
        <Newsletter />
        <Store />
      </main>

      <Footer />
      <CookieBanner />
    </div>
  );
}
