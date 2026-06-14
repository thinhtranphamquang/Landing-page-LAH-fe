# News Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the landing page `News` section with a Fuji Kaze-style hero carousel where each slide is exactly one `MUSIC`, `NEWS`, or `VIDEO` update.

**Architecture:** Keep the change scoped to the public frontend. Add a curated `newsCarouselSlides` data array in `src/utils/siteData.js`, render it with local carousel/modal state in `src/components/sections/News.jsx`, and add responsive styles in `src/styles/global.css`. Leave the existing `Music` and `Video` sections unchanged.

**Tech Stack:** React 19, Vite 8, plain CSS in `src/styles/global.css`, existing static data utilities.

---

## File Structure

- Modify `src/utils/siteData.js`
  - Add a curated `newsCarouselSlides` export.
  - Keep existing `newsItems`, `musicItems`, and `videoItems` exports so existing sections are not changed.
  - Keep the carousel capped in the component with `.slice(0, 10)`.

- Modify `src/components/sections/News.jsx`
  - Replace the horizontal news strip with a stateful hero carousel.
  - Render one slide at a time.
  - Render type-specific layouts/actions for `MUSIC`, `NEWS`, and `VIDEO`.
  - Add a YouTube modal for `VIDEO` slides.

- Modify `src/styles/global.css`
  - Add styles for the carousel shell, frame, labels, arrows, dots, type-specific layouts, action buttons, video modal reuse classes, and responsive behavior.
  - Leave existing `Music`, `Video`, Store, Checkout, and Admin styles intact.

- Verification only
  - Run `npm run build`.
  - Start Vite dev server and manually check `/` at desktop and mobile widths.

---

### Task 1: Add Curated News Carousel Data

**Files:**
- Modify: `src/utils/siteData.js`

- [ ] **Step 1: Add the `newsCarouselSlides` export**

Add this export after `newsItems` and before `videoItems` so the homepage carousel data stays near the related content:

```js
export const newsCarouselSlides = [
  {
    id: "music-giot-nuoc-mat-cuoi",
    type: "MUSIC",
    eyebrow: "Official Release",
    title: "Giọt nước mắt cuối",
    subtitle: "Lee Anh Huy official release",
    date: "2025.08.09",
    imageUrl: "https://i.ytimg.com/vi/grxFds2cCyo/hqdefault.jpg",
    streamUrl: "https://www.youtube.com/watch?v=grxFds2cCyo",
    shopUrl: "/store",
    viewMoreUrl: "#music",
  },
  {
    id: "news-thegioidienanh-mv",
    type: "NEWS",
    title: "Lee Anh Huy - Chàng ca sĩ đa năng, sở hữu nhiều giải thưởng ra mắt MV 'Giọt nước mắt cuối'",
    date: "2025.08.09",
    viewMoreUrl:
      "https://thegioidienanh.vn/lee-anh-huy-chang-ca-si-da-nang-so-huu-nhieu-giai-thuong-ra-mat-mv-giot-nuoc-mat-cuoi-84004.html",
  },
  {
    id: "video-mr-giot",
    type: "VIDEO",
    title: "Mr Giọt",
    date: "2025.08.09",
    imageUrl: "https://i.ytimg.com/vi/SCTmhN9FW-M/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=SCTmhN9FW-M",
    viewMoreUrl: "https://www.youtube.com/watch?v=SCTmhN9FW-M",
  },
  {
    id: "news-zhongsin-gala",
    type: "NEWS",
    title: "Thí sinh Việt Nam lần đầu tiên biểu diễn tại Gala Âm nhạc quốc tế ZhongSin",
    date: "2025.02.13",
    viewMoreUrl:
      "https://thanhnien.vn/le-anh-huy-lan-dau-tien-bieu-dien-tai-gala-am-nhac-quoc-te-zhongsin-185250213175728454.htm",
  },
  {
    id: "music-nhat-bai-thien-dia-cover",
    type: "MUSIC",
    eyebrow: "YouTube Release",
    title: "Nhất Bái Thiên Địa",
    subtitle: "The Flob - Lee Anh Huy Cover",
    date: "2025.01.20",
    imageUrl: "https://i.ytimg.com/vi/upC0R-u8XhQ/hqdefault.jpg",
    streamUrl: "https://www.youtube.com/watch?v=upC0R-u8XhQ",
    shopUrl: "/store",
    viewMoreUrl: "#music",
  },
];
```

- [ ] **Step 2: Verify the export exists**

Run:

```bash
rg -n "newsCarouselSlides" src/utils/siteData.js
```

Expected: one `export const newsCarouselSlides` match.

- [ ] **Step 3: Commit the data-only change**

Run:

```bash
git add src/utils/siteData.js
git commit -m "Add curated news carousel data"
```

Expected: commit includes only `src/utils/siteData.js`.

---

### Task 2: Replace `News.jsx` With The Hero Carousel

**Files:**
- Modify: `src/components/sections/News.jsx`

- [ ] **Step 1: Replace the current component**

Replace the file content with:

```jsx
import React, { useEffect, useMemo, useState } from "react";
import { newsCarouselSlides } from "../../utils";

const MAX_NEWS_SLIDES = 10;

function getYouTubeEmbedUrl(url) {
  if (!url) {
    return "";
  }

  const parsedUrl = new URL(url, window.location.origin);
  const videoId = parsedUrl.searchParams.get("v") || parsedUrl.pathname.split("/").filter(Boolean).pop();

  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}

function SlideActions({ slide, onPlay }) {
  if (slide.type === "MUSIC") {
    return (
      <div className="news-hero-actions">
        {slide.streamUrl ? (
          <a className="news-hero-pill" href={slide.streamUrl} target="_blank" rel="noreferrer">
            Stream <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        {slide.shopUrl ? (
          <a className="news-hero-pill" href={slide.shopUrl}>
            Shop <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        {slide.viewMoreUrl ? (
          <a className="news-hero-pill news-hero-pill-dark" href={slide.viewMoreUrl}>
            View More <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
    );
  }

  if (slide.type === "VIDEO") {
    return (
      <div className="news-hero-actions">
        <button className="news-hero-pill news-hero-pill-dark" type="button" onClick={onPlay}>
          Play <span aria-hidden="true">▶</span>
        </button>
        {slide.viewMoreUrl ? (
          <a className="news-hero-pill" href={slide.viewMoreUrl} target="_blank" rel="noreferrer">
            View More <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
    );
  }

  return slide.viewMoreUrl ? (
    <div className="news-hero-actions">
      <a className="news-hero-pill news-hero-pill-dark" href={slide.viewMoreUrl} target="_blank" rel="noreferrer">
        View More <span aria-hidden="true">→</span>
      </a>
    </div>
  ) : null;
}

function MusicSlide({ slide }) {
  return (
    <article className="news-hero-slide news-hero-slide-music">
      <div className="news-hero-copy">
        {slide.eyebrow ? <p className="news-hero-eyebrow">{slide.eyebrow}</p> : null}
        <h3>{slide.title}</h3>
        {slide.subtitle ? <p className="news-hero-subtitle">{slide.subtitle}</p> : null}
        {slide.date ? <p className="news-hero-date">{slide.date}</p> : null}
        <SlideActions slide={slide} />
      </div>
      {slide.imageUrl ? (
        <div className="news-hero-artwork">
          <img src={slide.imageUrl} alt={slide.title} loading="lazy" />
        </div>
      ) : null}
    </article>
  );
}

function TextNewsSlide({ slide }) {
  return (
    <article className="news-hero-slide news-hero-slide-news">
      <div className="news-hero-news-copy">
        <h3>{slide.title}</h3>
        {slide.date ? <p className="news-hero-date">{slide.date}</p> : null}
        <SlideActions slide={slide} />
      </div>
    </article>
  );
}

function VideoSlide({ slide, onPlay }) {
  return (
    <article className="news-hero-slide news-hero-slide-video">
      <button className="news-hero-video-thumb" type="button" aria-label={`Play ${slide.title}`} onClick={onPlay}>
        {slide.imageUrl ? <img src={slide.imageUrl} alt="" loading="lazy" aria-hidden="true" /> : null}
        <span className="news-hero-play-mark" aria-hidden="true">▶</span>
        <span className="news-hero-video-title">{slide.title}</span>
      </button>
      <SlideActions slide={slide} onPlay={onPlay} />
    </article>
  );
}

export function News() {
  const slides = useMemo(() => newsCarouselSlides.slice(0, MAX_NEWS_SLIDES), []);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const activeSlide = slides[activeIndex];
  const activeVideoEmbedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.videoUrl) : "";

  const goToPrevious = () => {
    setActiveIndex((index) => (index === 0 ? slides.length - 1 : index - 1));
  };

  const goToNext = () => {
    setActiveIndex((index) => (index + 1) % slides.length);
  };

  useEffect(() => {
    document.body.style.overflow = activeVideo ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [activeVideo]);

  useEffect(() => {
    if (!activeVideo) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveVideo(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeVideo]);

  if (!activeSlide) {
    return null;
  }

  return (
    <section id="news" className="content-section news-carousel-section" aria-label="News">
      <div className="news-carousel-label">{activeSlide.type}</div>

      <div className="news-carousel-frame" data-slide-type={activeSlide.type.toLowerCase()}>
        {slides.length > 1 ? (
          <button className="news-carousel-arrow news-carousel-arrow-left" type="button" aria-label="Previous news slide" onClick={goToPrevious}>
            <span aria-hidden="true">←</span>
          </button>
        ) : null}

        {activeSlide.type === "MUSIC" ? <MusicSlide slide={activeSlide} /> : null}
        {activeSlide.type === "NEWS" ? <TextNewsSlide slide={activeSlide} /> : null}
        {activeSlide.type === "VIDEO" ? <VideoSlide slide={activeSlide} onPlay={() => setActiveVideo(activeSlide)} /> : null}

        {slides.length > 1 ? (
          <button className="news-carousel-arrow news-carousel-arrow-right" type="button" aria-label="Next news slide" onClick={goToNext}>
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </div>

      {slides.length > 1 ? (
        <div className="news-carousel-dots" aria-label="News slide pagination">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={`news-carousel-dot${activeIndex === index ? " is-active" : ""}`}
              type="button"
              aria-label={`Show ${slide.type.toLowerCase()} slide ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      ) : null}

      {activeVideo ? (
        <div className="video-modal" role="dialog" aria-modal="true" aria-label={`${activeVideo.title} full video`} onMouseDown={() => setActiveVideo(null)}>
          <button className="video-modal-close" type="button" aria-label="Close video" onClick={() => setActiveVideo(null)}>
            X
          </button>

          <div className="video-modal-frame" onMouseDown={(event) => event.stopPropagation()}>
            <iframe
              src={activeVideoEmbedUrl}
              title={activeVideo.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
```

- [ ] **Step 2: Run a compile check**

Run:

```bash
npm run build
```

Expected before CSS polish: Vite build succeeds, or any failure points to a real JSX/import issue to fix before continuing.

- [ ] **Step 3: Commit the component change**

Run:

```bash
git add src/components/sections/News.jsx
git commit -m "Build news hero carousel component"
```

Expected: commit includes only `src/components/sections/News.jsx`.

---

### Task 3: Add Responsive News Carousel Styles

**Files:**
- Modify: `src/styles/global.css`

- [ ] **Step 1: Add desktop carousel CSS**

Add this CSS near the existing section/news styles, before the old `.news-strip` rules or directly after the video modal block:

```css
.news-carousel-section {
  position: relative;
  left: calc(-1 * (var(--sidebar-width) + 4rem));
  width: 100vw;
  min-height: var(--home-section-height);
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 2.2rem;
  padding: 4rem calc(var(--page-gap) + 4rem) 3.4rem calc(var(--sidebar-width) + 4rem + var(--page-gap));
  overflow: hidden;
  border-top: 1px solid var(--line);
}

.news-carousel-label {
  min-width: clamp(9.5rem, 12vw, 13.5rem);
  padding: 0.85rem 2.2rem;
  border: 1px solid rgba(201, 87, 65, 0.92);
  font-family: "Epilogue", sans-serif;
  font-size: clamp(1.8rem, 3vw, 2.7rem);
  font-weight: 400;
  line-height: 1;
  text-align: center;
  text-transform: uppercase;
}

.news-carousel-frame {
  position: relative;
  width: min(76vw, 86rem);
  min-height: clamp(27rem, 54vh, 42rem);
  display: grid;
  align-items: center;
  border: 1px solid rgba(201, 87, 65, 0.92);
}

.news-hero-slide {
  min-height: clamp(24rem, 48vh, 37rem);
  display: grid;
  align-items: center;
  padding: clamp(2rem, 4vw, 4.8rem);
}

.news-hero-slide-music {
  grid-template-columns: minmax(0, 1fr) minmax(18rem, 34rem);
  gap: clamp(2rem, 5vw, 5rem);
}

.news-hero-copy {
  display: grid;
  justify-items: start;
  gap: 1rem;
}

.news-hero-eyebrow,
.news-hero-date,
.news-hero-subtitle {
  margin: 0;
}

.news-hero-eyebrow {
  font-family: "Epilogue", sans-serif;
  font-size: clamp(1.4rem, 3vw, 3.7rem);
  font-weight: 800;
  line-height: 1.06;
}

.news-hero-slide h3 {
  margin: 0;
  font-family: "Epilogue", sans-serif;
  font-size: clamp(2.8rem, 8vw, 8.5rem);
  font-weight: 800;
  line-height: 0.92;
  letter-spacing: 0;
  text-transform: none;
}

.news-hero-subtitle {
  max-width: 30rem;
  color: var(--muted);
  font-size: clamp(1rem, 1.4vw, 1.35rem);
  line-height: 1.45;
}

.news-hero-date {
  color: var(--text);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.news-hero-artwork {
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: #deded8;
}

.news-hero-artwork img,
.news-hero-video-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.news-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  margin-top: 1.1rem;
}

.news-hero-copy .news-hero-actions {
  justify-content: flex-start;
}

.news-hero-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-width: 8.4rem;
  min-height: 2.55rem;
  padding: 0.65rem 1.4rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  color: var(--text);
  background: transparent;
  cursor: pointer;
  text-decoration: none;
  font-size: 0.95rem;
  line-height: 1;
}

.news-hero-pill-dark {
  border-color: #2d2d2d;
  color: #ffffff;
  background: #2d2d2d;
  box-shadow: 0 16px 34px rgba(31, 31, 31, 0.18);
}

.news-hero-pill:hover,
.news-hero-pill:focus-visible {
  outline: none;
  transform: translateY(-1px);
}

.news-hero-slide-news {
  place-items: center;
  text-align: center;
}

.news-hero-news-copy {
  width: min(100%, 62rem);
  display: grid;
  justify-items: center;
  gap: 1.25rem;
}

.news-hero-news-copy h3 {
  font-size: clamp(2rem, 4.5vw, 4.2rem);
  line-height: 1.08;
}

.news-hero-slide-video {
  justify-items: center;
  gap: 1.65rem;
}

.news-hero-video-thumb {
  position: relative;
  width: min(100%, 72rem);
  aspect-ratio: 16 / 7;
  overflow: hidden;
  border: 0;
  background: #111111;
  cursor: pointer;
}

.news-hero-video-thumb::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.02), rgba(0, 0, 0, 0.32));
}

.news-hero-play-mark {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 4.6rem;
  height: 4.6rem;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 50%;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.24);
  transform: translate(-50%, -50%);
}

.news-hero-video-title {
  position: absolute;
  left: 1.4rem;
  bottom: 1.25rem;
  z-index: 1;
  color: #ffffff;
  font-size: clamp(1.25rem, 2.2vw, 2.1rem);
  font-weight: 700;
}

.news-carousel-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  width: 4.2rem;
  height: 4.2rem;
  border: 0;
  color: var(--text);
  background: transparent;
  cursor: pointer;
  font-size: 2rem;
  transform: translateY(-50%);
}

.news-carousel-arrow-left {
  left: -4.8rem;
}

.news-carousel-arrow-right {
  right: -4.8rem;
}

.news-carousel-arrow:hover,
.news-carousel-arrow:focus-visible {
  outline: none;
  color: var(--nav-accent);
}

.news-carousel-dots {
  display: flex;
  justify-content: center;
  gap: 1.25rem;
}

.news-carousel-dot {
  width: 0.72rem;
  height: 0.72rem;
  padding: 0;
  border: 1px solid var(--text);
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.news-carousel-dot.is-active {
  background: var(--text);
}
```

- [ ] **Step 2: Add mobile responsive CSS**

Add these rules inside the existing `@media (max-width: 900px)` block:

```css
  .news-carousel-section {
    left: 0;
    width: auto;
    min-height: var(--home-section-height);
    padding: 4rem 0;
  }

  .news-carousel-label {
    min-width: 8rem;
    padding: 0.7rem 1.5rem;
    font-size: 1.8rem;
  }

  .news-carousel-frame {
    width: 100%;
    min-height: auto;
  }

  .news-hero-slide {
    min-height: 28rem;
    padding: 2rem 1.2rem;
  }

  .news-hero-slide-music {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .news-hero-copy {
    justify-items: center;
    text-align: center;
  }

  .news-hero-copy .news-hero-actions {
    justify-content: center;
  }

  .news-hero-slide h3 {
    font-size: clamp(2.5rem, 16vw, 4.4rem);
  }

  .news-hero-news-copy h3 {
    font-size: clamp(1.9rem, 9vw, 3rem);
  }

  .news-hero-artwork {
    width: min(100%, 22rem);
    justify-self: center;
  }

  .news-hero-video-thumb {
    aspect-ratio: 16 / 10;
  }

  .news-carousel-arrow {
    display: none;
  }

  .news-carousel-dots {
    gap: 0.9rem;
  }
```

- [ ] **Step 3: Run build after styling**

Run:

```bash
npm run build
```

Expected: Vite build completes successfully.

- [ ] **Step 4: Commit the CSS change**

Run:

```bash
git add src/styles/global.css
git commit -m "Style news hero carousel"
```

Expected: commit includes only `src/styles/global.css`.

---

### Task 4: Verify Behavior End-to-End

**Files:**
- No source changes unless verification finds a bug.

- [ ] **Step 1: Run production build**

Run:

```bash
npm run build
```

Expected: command exits successfully and prints Vite build output with generated `dist/` assets.

- [ ] **Step 2: Start the Vite dev server**

Run:

```bash
npm run dev
```

Expected: Vite prints a local URL such as `http://localhost:5173/`.

- [ ] **Step 3: Manual desktop verification**

Open the dev URL at desktop width and verify:

```text
- Section id/name remains News.
- First visible slide is one curated item.
- Slide label changes between MUSIC, NEWS, and VIDEO.
- Previous and next arrows loop through slides.
- Dot count equals visible slide count and is not more than 10.
- MUSIC slide shows Stream, Shop, and View More when those URLs exist.
- NEWS slide shows title, date, and View More.
- VIDEO slide shows a thumbnail and play control.
- VIDEO play opens a modal.
- Modal closes from X, backdrop click, and Escape key.
- Existing Music and Video sections below News still render.
```

- [ ] **Step 4: Manual mobile verification**

Use browser responsive mode around `390px` wide and verify:

```text
- News carousel content does not overlap sidebar/header/social UI.
- Long titles wrap without clipping.
- MUSIC artwork appears below text.
- Dots remain visible and tappable.
- Video thumbnail keeps a stable aspect ratio.
- Modal is usable on mobile.
```

- [ ] **Step 5: Check git diff and avoid unrelated files**

Run:

```bash
git status --short
git diff --stat
```

Expected:

```text
Only intended files for this feature are modified:
src/utils/siteData.js
src/components/sections/News.jsx
src/styles/global.css
```

Pre-existing unrelated modified/untracked files in the worktree should remain untouched and should not be staged.

- [ ] **Step 6: Final feature commit if earlier task commits were skipped**

If the task-level commits were not created, make one scoped commit:

```bash
git add src/utils/siteData.js src/components/sections/News.jsx src/styles/global.css
git commit -m "Redesign news section as hero carousel"
```

Expected: commit includes only the three feature files.
