import React, { useEffect, useState } from "react";

const navItems = [
  { id: "news", label: "NEWS" },
  { id: "music", label: "MUSIC" },
  { id: "video", label: "VIDEO" },
  { id: "newsletter", label: "NEWSLETTER" },
  { id: "store", label: "STORE" },
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/_leeanhhuynee/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/lee.anh.huy.2024", icon: "facebook" },
  { label: "Tiktok", href: "https://www.tiktok.com/@_leeanhhuynee", icon: "tiktok" },
  { label: "Youtube", href: "https://www.youtube.com/@leeanhhuyy", icon: "youtube" },
  { label: "Spotify", href: "https://open.spotify.com/artist/2068z8iju0S2kVGly5aR3F", icon: "spotify" },
  { label: "Applemusic", href: "#", icon: "applemusic" },
];

const musicItems = [
  {
    title: "Nhất Bái Thiên Địa - The Flob - Lee Anh Huy Cover",
    type: "YouTube Release",
    year: "",
    imageUrl: "https://i.ytimg.com/vi/upC0R-u8XhQ/hqdefault.jpg",
    streamUrl: "https://www.youtube.com/watch?v=upC0R-u8XhQ",
  },
  {
    title: "I PLAYED CARMEN - MARCIN AT BIGGEST STAGE IN SINGAPORE",
    type: "YouTube Release",
    year: "",
    imageUrl: "https://i.ytimg.com/vi/U5rayJw0Pg8/hqdefault.jpg",
    streamUrl: "https://youtu.be/U5rayJw0Pg8?si=JfKMeuHpBvJ8lobg",
  },
  {
    title: "So thanks for showing me exit sign",
    type: "YouTube Release",
    year: "",
    imageUrl: "https://i.ytimg.com/vi/lrv8MHoMTmY/hqdefault.jpg",
    streamUrl: "https://youtu.be/lrv8MHoMTmY?si=R7Mto6uRLj3fjP9h",
  },
  {
    title: "Lee Anh Huy - Giọt nước mắt cuối ( Official )",
    type: "Official Release",
    year: "",
    imageUrl: "https://i.ytimg.com/vi/grxFds2cCyo/hqdefault.jpg",
    streamUrl: "https://www.youtube.com/watch?v=grxFds2cCyo",
  },
];

const newsItems = [
  {
    title: "Lee Anh Huy - Chàng ca sĩ đa năng, sở hữu nhiều giải thưởng ra mắt MV 'Giọt nước mắt cuối'",
    date: "2025.08.09",
    url: "https://thegioidienanh.vn/lee-anh-huy-chang-ca-si-da-nang-so-huu-nhieu-giai-thuong-ra-mat-mv-giot-nuoc-mat-cuoi-84004.html",
  },
  {
    title: "Thí sinh Việt Nam lần đầu tiên biểu diễn tại Gala Âm nhạc quốc tế ZhongSin",
    date: "2025.02.13",
    url: "https://thanhnien.vn/le-anh-huy-lan-dau-tien-bieu-dien-tai-gala-am-nhac-quoc-te-zhongsin-185250213175728454.htm",
  },
  {
    title: "Pre: Prema digital release announced across major platforms.",
    date: "2026.03.27",
    url: "#",
  },
  {
    title: "New concept visuals released for the upcoming performance cycle.",
    date: "2026.03.18",
    url: "#",
  },
  {
    title: "Official fan newsletter reopens with early access updates.",
    date: "2026.03.05",
    url: "#",
  },
];

const videoItems = [
  {
    title: "MARCIN LIVE IN SWIZERLAND 2025",
    label: "Live Performance",
    imageUrl: "https://i.ytimg.com/vi/gbO3Xeb-DoI/hqdefault.jpg",
    url: "https://youtu.be/gbO3Xeb-DoI?si=K6JhLgpgUYSqA7py",
  },
];

const heroImageUrl = "/artist-intro.jpg";

const sections = [
  { id: "newsletter", index: "04", title: "N E W S L E T T E R" },
  { id: "store", index: "05", title: "S T O R E" },
];

function SocialIcon({ type }) {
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

export default function App() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("intro");

  useEffect(() => {
    const sectionElements = document.querySelectorAll("main section[id]");
    if (!sectionElements.length) {
      return undefined;
    }

    const visibleSections = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleSections.delete(entry.target.id);
          }
        });

        let nextSection = "intro";
        let maxRatio = 0;

        visibleSections.forEach((ratio, id) => {
          if (ratio >= maxRatio) {
            maxRatio = ratio;
            nextSection = id;
          }
        });

        setActiveSection(nextSection);
      },
      {
        rootMargin: "-15% 0px -35% 0px",
        threshold: [0.2, 0.35, 0.5, 0.7],
      },
    );

    sectionElements.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={isNavOpen}
        aria-controls="primary-navigation"
        aria-label="Toggle navigation menu"
        onClick={() => setIsNavOpen((open) => !open)}
      >
        <span />
        <span />
      </button>

      <div className={`page-shell theme-${activeSection}${isNavOpen ? " is-nav-open" : ""}`}>
        <aside className="site-sidebar">
          <a className="brand-mark" href="#intro" aria-label="Back to intro section" onClick={() => setIsNavOpen(false)}>
            <span>LAH</span>
          </a>
          <nav className="site-nav" aria-label="Primary">
            <ul id="primary-navigation" className="nav-list">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} onClick={() => setIsNavOpen(false)}>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <aside className="social-sidebar" aria-label="Artist social links">
          <ul className="social-list">
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a className="social-link" href={item.href} aria-label={item.label}>
                  <SocialIcon type={item.icon} />
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <main className="site-main">
          <section id="intro" className="intro-section">
            <div className="intro-image-wrap">
              <img className="intro-image" src={heroImageUrl} alt="Portrait of the artist" />
            </div>
          </section>

          <section id="news" className="content-section">
            <div className="section-heading">
              <p className="section-index">01</p>
              <h2>N E W S</h2>
            </div>
            <div className="news-list">
              {newsItems.map((item) => (
                <article key={`${item.date}-${item.title}`} className="news-item">
                  <p className="news-date">{item.date}</p>
                  <h3>{item.title}</h3>
                  <a className="inline-link" href={item.url}>
                    View More
                  </a>
                </article>
              ))}
            </div>
            <div className="section-footer">
              <a className="view-more" href="#newsletter">
                View More
              </a>
            </div>
          </section>

          <section id="music" className="content-section">
            <div className="section-heading">
              <p className="section-index">02</p>
              <h2>M U S I C</h2>
            </div>
            <div className="music-grid">
              {musicItems.map((item) => (
                <article key={item.title} className="music-card">
                  <a className="artwork artwork-photo" href={item.streamUrl}>
                    <img src={item.imageUrl} alt={item.title} loading="lazy" />
                    <div className="artwork-inner">
                      {item.year ? <span>{item.year}</span> : <span>Lee Anh Huy</span>}
                      <strong>{item.title}</strong>
                    </div>
                  </a>
                  <div className="card-copy">
                    <p className="card-kicker">{item.type}</p>
                    <h3>{item.title}</h3>
                  </div>
                  <div className="card-actions">
                    <a className="action-button" href={item.streamUrl}>
                      Stream
                    </a>
                  </div>
                </article>
              ))}
            </div>
            <div className="section-footer">
              <a className="view-more" href="#video">
                View More
              </a>
            </div>
          </section>

          <section id="video" className="content-section">
            <div className="section-heading">
              <p className="section-index">03</p>
              <h2>V I D E O</h2>
            </div>
            <div className="video-grid">
              {videoItems.map((item) => (
                <article key={item.title} className="video-card">
                  <a className="video-thumb artwork artwork-photo" href={item.url}>
                    <img src={item.imageUrl} alt={item.title} loading="lazy" />
                    <span className="play-button">Play</span>
                  </a>
                  <div className="card-copy">
                    <p className="card-kicker">{item.label}</p>
                    <h3>{item.title}</h3>
                  </div>
                </article>
              ))}
            </div>
            <div className="section-footer">
              <a className="view-more" href="#newsletter">
                View More
              </a>
            </div>
          </section>

          {sections.map((section) => (
            <section key={section.id} id={section.id} className="placeholder-section">
              {section.index ? <p className="section-index">{section.index}</p> : null}
              <h2>{section.title}</h2>
              {section.subtitle ? <p>{section.subtitle}</p> : null}
            </section>
          ))}
        </main>
      </div>
    </>
  );
}
