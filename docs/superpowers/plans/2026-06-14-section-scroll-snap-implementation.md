# Section Scroll Snap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Fuji Kaze-like desktop section snapping to the public LAH landing page while keeping mobile scrolling natural.

**Architecture:** Add pure section-snap utilities with Node tests, then add a focused `useSectionSnap` React hook that attaches wheel and keyboard handlers only on the landing page. CSS adds a scoped snap baseline through a class on `document.documentElement`, so store/admin routes are not affected.

**Tech Stack:** React 19, Vite, native browser scrolling APIs, Node test runner, global CSS.

---

## File Structure

- Create: `src/hooks/useSectionSnapUtils.js`
  - Pure functions for section id list, index clamping, wheel threshold, keyboard direction, and enablement checks.
- Create: `src/hooks/useSectionSnapUtils.test.js`
  - Node tests for utility behavior.
- Create: `src/hooks/useSectionSnap.js`
  - React hook that wires desktop wheel and keyboard section navigation.
- Modify: `src/hooks/index.js`
  - Export `useSectionSnap`.
- Modify: `src/pages/Home.jsx`
  - Call `useSectionSnap()` in the landing page only.
- Modify: `src/styles/global.css`
  - Add scoped snap baseline using `html.landing-section-snap`.
- Modify: `src/styles/global.test.js`
  - Add CSS contract tests for scoped snap baseline.

---

### Task 1: Add Pure Section Snap Utilities

**Files:**
- Create: `src/hooks/useSectionSnapUtils.js`
- Create: `src/hooks/useSectionSnapUtils.test.js`

- [ ] **Step 1: Write the failing utility tests**

Create `src/hooks/useSectionSnapUtils.test.js`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  WHEEL_DELTA_THRESHOLD,
  clampSectionIndex,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getSectionIds,
  getWheelSectionIntent,
  shouldEnableSectionSnap,
} from "./useSectionSnapUtils.js";

test("builds landing section ids with intro first and nav items after it", () => {
  assert.deepEqual(
    getSectionIds([
      { id: "news" },
      { id: "music" },
      { id: "video" },
    ]),
    ["intro", "news", "music", "video"],
  );
});

test("clamps section indexes to available bounds", () => {
  assert.equal(clampSectionIndex(-2, 6), 0);
  assert.equal(clampSectionIndex(3, 6), 3);
  assert.equal(clampSectionIndex(8, 6), 5);
  assert.equal(clampSectionIndex(3, 0), 0);
});

test("returns adjacent section indexes without wrapping", () => {
  assert.equal(getAdjacentSectionIndex(0, -1, 6), 0);
  assert.equal(getAdjacentSectionIndex(0, 1, 6), 1);
  assert.equal(getAdjacentSectionIndex(4, 1, 6), 5);
  assert.equal(getAdjacentSectionIndex(5, 1, 6), 5);
});

test("finds the nearest section top for current scroll position", () => {
  assert.equal(getNearestSectionIndex([0, 900, 1800], 40), 0);
  assert.equal(getNearestSectionIndex([0, 900, 1800], 760), 1);
  assert.equal(getNearestSectionIndex([0, 900, 1800], 1550), 2);
  assert.equal(getNearestSectionIndex([], 1550), 0);
});

test("ignores small wheel deltas and returns one-section direction for meaningful gestures", () => {
  assert.equal(getWheelSectionIntent(WHEEL_DELTA_THRESHOLD - 1), 0);
  assert.equal(getWheelSectionIntent(WHEEL_DELTA_THRESHOLD + 1), 1);
  assert.equal(getWheelSectionIntent((WHEEL_DELTA_THRESHOLD + 1) * -1), -1);
});

test("maps keyboard keys to section navigation intents", () => {
  assert.equal(getKeyboardSectionIntent("ArrowDown"), 1);
  assert.equal(getKeyboardSectionIntent("PageDown"), 1);
  assert.equal(getKeyboardSectionIntent(" "), 1);
  assert.equal(getKeyboardSectionIntent("ArrowUp"), -1);
  assert.equal(getKeyboardSectionIntent("PageUp"), -1);
  assert.equal(getKeyboardSectionIntent("Home"), "first");
  assert.equal(getKeyboardSectionIntent("End"), "last");
  assert.equal(getKeyboardSectionIntent("Enter"), 0);
});

test("enables section snapping only for desktop without reduced motion", () => {
  assert.equal(shouldEnableSectionSnap({ isDesktop: true, prefersReducedMotion: false }), true);
  assert.equal(shouldEnableSectionSnap({ isDesktop: false, prefersReducedMotion: false }), false);
  assert.equal(shouldEnableSectionSnap({ isDesktop: true, prefersReducedMotion: true }), false);
});

test("exports desktop threshold constants used by the hook", () => {
  assert.equal(SECTION_SNAP_MIN_WIDTH, 900);
  assert.equal(SECTION_SNAP_LOCK_MS, 850);
});
```

- [ ] **Step 2: Run utility tests and verify they fail**

Run:

```bash
node --test src/hooks/useSectionSnapUtils.test.js
```

Expected: FAIL because `src/hooks/useSectionSnapUtils.js` does not exist.

- [ ] **Step 3: Add minimal utility implementation**

Create `src/hooks/useSectionSnapUtils.js`:

```js
export const SECTION_SNAP_MIN_WIDTH = 900;
export const SECTION_SNAP_LOCK_MS = 850;
export const WHEEL_DELTA_THRESHOLD = 36;

export function getSectionIds(navItems) {
  return ["intro", ...navItems.map((item) => item.id)];
}

export function clampSectionIndex(index, sectionCount) {
  if (sectionCount <= 0) {
    return 0;
  }

  return Math.min(Math.max(index, 0), sectionCount - 1);
}

export function getAdjacentSectionIndex(currentIndex, direction, sectionCount) {
  return clampSectionIndex(currentIndex + direction, sectionCount);
}

export function getNearestSectionIndex(sectionTops, scrollTop) {
  if (!sectionTops.length) {
    return 0;
  }

  return sectionTops.reduce((nearestIndex, sectionTop, index) => {
    const nearestDistance = Math.abs(sectionTops[nearestIndex] - scrollTop);
    const currentDistance = Math.abs(sectionTop - scrollTop);

    return currentDistance < nearestDistance ? index : nearestIndex;
  }, 0);
}

export function getWheelSectionIntent(deltaY, threshold = WHEEL_DELTA_THRESHOLD) {
  if (deltaY > threshold) {
    return 1;
  }

  if (deltaY < threshold * -1) {
    return -1;
  }

  return 0;
}

export function getKeyboardSectionIntent(key) {
  if (key === "ArrowDown" || key === "PageDown" || key === " ") {
    return 1;
  }

  if (key === "ArrowUp" || key === "PageUp") {
    return -1;
  }

  if (key === "Home") {
    return "first";
  }

  if (key === "End") {
    return "last";
  }

  return 0;
}

export function shouldEnableSectionSnap({ isDesktop, prefersReducedMotion }) {
  return Boolean(isDesktop && !prefersReducedMotion);
}
```

- [ ] **Step 4: Run utility tests and verify they pass**

Run:

```bash
node --test src/hooks/useSectionSnapUtils.test.js
```

Expected: PASS, 8 tests.

- [ ] **Step 5: Commit Task 1**

Run:

```bash
git add src/hooks/useSectionSnapUtils.js src/hooks/useSectionSnapUtils.test.js
git commit -m "Add section snap utilities"
```

Expected: Commit contains only utility source and tests.

---

### Task 2: Add Landing Page Section Snap Hook

**Files:**
- Create: `src/hooks/useSectionSnap.js`
- Modify: `src/hooks/index.js`
- Modify: `src/pages/Home.jsx`

- [ ] **Step 1: Add hook implementation**

Create `src/hooks/useSectionSnap.js`:

```js
import { useEffect, useRef } from "react";
import { navItems } from "../utils";
import {
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getSectionIds,
  getWheelSectionIntent,
  shouldEnableSectionSnap,
} from "./useSectionSnapUtils";

function getSectionElements(sectionIds) {
  return sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
}

function getSectionTops(sectionElements) {
  return sectionElements.map((section) => section.getBoundingClientRect().top + window.scrollY);
}

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;

  return tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || target.isContentEditable;
}

function isModalInteraction(target) {
  return target instanceof HTMLElement && Boolean(target.closest(".video-modal"));
}

export function useSectionSnap({ enabled = true } = {}) {
  const isAnimatingRef = useRef(false);
  const unlockTimerRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const sectionIds = getSectionIds(navItems);
    const desktopQuery = window.matchMedia(`(min-width: ${SECTION_SNAP_MIN_WIDTH}px)`);
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    document.documentElement.classList.add("landing-section-snap");

    const canSnap = () =>
      shouldEnableSectionSnap({
        isDesktop: desktopQuery.matches,
        prefersReducedMotion: reducedMotionQuery.matches,
      });

    const unlockSoon = () => {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, SECTION_SNAP_LOCK_MS);
    };

    const scrollToSectionIndex = (targetIndex, behavior = "smooth") => {
      const sectionElements = getSectionElements(sectionIds);
      const targetSection = sectionElements[targetIndex];

      if (!targetSection) {
        return;
      }

      isAnimatingRef.current = true;
      targetSection.scrollIntoView({ behavior, block: "start" });
      unlockSoon();
    };

    const getCurrentSectionIndex = () => {
      const sectionElements = getSectionElements(sectionIds);
      return getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
    };

    const handleWheel = (event) => {
      if (!canSnap() || isModalInteraction(event.target)) {
        return;
      }

      const direction = getWheelSectionIntent(event.deltaY);

      if (!direction) {
        return;
      }

      event.preventDefault();

      if (isAnimatingRef.current) {
        return;
      }

      const sectionElements = getSectionElements(sectionIds);
      const currentIndex = getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
      const nextIndex = getAdjacentSectionIndex(currentIndex, direction, sectionElements.length);

      if (nextIndex === currentIndex) {
        return;
      }

      scrollToSectionIndex(nextIndex);
    };

    const handleKeyDown = (event) => {
      if (!canSnap() || isEditableTarget(event.target) || isModalInteraction(event.target)) {
        return;
      }

      const intent = getKeyboardSectionIntent(event.key);

      if (!intent) {
        return;
      }

      event.preventDefault();

      if (isAnimatingRef.current) {
        return;
      }

      const sectionElements = getSectionElements(sectionIds);
      const currentIndex = getCurrentSectionIndex();
      const targetIndex =
        intent === "first"
          ? 0
          : intent === "last"
            ? sectionElements.length - 1
            : getAdjacentSectionIndex(currentIndex, intent, sectionElements.length);

      if (targetIndex === currentIndex) {
        return;
      }

      scrollToSectionIndex(targetIndex);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.classList.remove("landing-section-snap");
      window.clearTimeout(unlockTimerRef.current);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled]);
}
```

- [ ] **Step 2: Export the hook**

Modify `src/hooks/index.js` so it contains:

```js
export * from "./useActiveSection";
export * from "./useCookieConsent";
export * from "./useEdgeCursor";
export * from "./useMusicInteraction";
export * from "./useNewsletterForm";
export * from "./useSectionSnap";
```

- [ ] **Step 3: Wire the hook into the public landing page**

Modify `src/pages/Home.jsx`:

```jsx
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
```

- [ ] **Step 4: Run existing hook utility tests**

Run:

```bash
node --test src/hooks/useSectionSnapUtils.test.js
```

Expected: PASS. This verifies the hook is still consuming stable utility behavior.

- [ ] **Step 5: Run build**

Run:

```bash
npm run build
```

Expected: PASS. This catches bad React imports or browser API syntax issues.

- [ ] **Step 6: Commit Task 2**

Run:

```bash
git add src/hooks/useSectionSnap.js src/hooks/index.js src/pages/Home.jsx
git commit -m "Add landing section snap hook"
```

Expected: Commit contains only hook integration changes.

---

### Task 3: Add Scoped CSS Snap Baseline

**Files:**
- Modify: `src/styles/global.css`
- Modify: `src/styles/global.test.js`

- [ ] **Step 1: Write failing CSS contract tests**

Append to `src/styles/global.test.js`:

```js
test("landing section snap CSS is scoped to the landing page class", () => {
  const htmlSnapRule = getRule("html.landing-section-snap");

  assert.match(htmlSnapRule, /scroll-snap-type:\s*y proximity/);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-align:\s*start/s);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-stop:\s*always/s);
});

test("section snapping respects reduced motion", () => {
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*html\.landing-section-snap\s*\{[^}]*scroll-snap-type:\s*none/s,
  );
});
```

- [ ] **Step 2: Run CSS tests and verify they fail**

Run:

```bash
node --test src/styles/global.test.js
```

Expected: FAIL because the `html.landing-section-snap` CSS does not exist yet.

- [ ] **Step 3: Add scoped CSS**

Add near the existing `html` and section rules in `src/styles/global.css`:

```css
html.landing-section-snap {
  scroll-snap-type: y proximity;
  scroll-padding-top: 0;
}

.landing-section-snap .site-main > section {
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

@media (prefers-reduced-motion: reduce) {
  html.landing-section-snap {
    scroll-behavior: auto;
    scroll-snap-type: none;
  }

  .landing-section-snap .site-main > section {
    scroll-snap-align: none;
    scroll-snap-stop: normal;
  }
}
```

- [ ] **Step 4: Run CSS tests and verify they pass**

Run:

```bash
node --test src/styles/global.test.js
```

Expected: PASS.

- [ ] **Step 5: Commit Task 3**

Run:

```bash
git add src/styles/global.css src/styles/global.test.js
git commit -m "Add scoped landing scroll snap styles"
```

Expected: Commit contains only scoped snap CSS and CSS tests.

---

### Task 4: Final Verification

**Files:**
- No new files.

- [ ] **Step 1: Run all focused tests**

Run:

```bash
node --test src/hooks/useSectionSnapUtils.test.js
node --test src/styles/global.test.js
node --test src/components/sections/NewsMarkup.test.js
node --test src/components/sections/newsCarouselUtils.test.js
```

Expected:

- `useSectionSnapUtils.test.js`: PASS.
- `global.test.js`: PASS.
- `NewsMarkup.test.js`: PASS.
- `newsCarouselUtils.test.js`: PASS.

- [ ] **Step 2: Run production build**

Run:

```bash
npm run build
```

Expected: PASS with Vite production output.

- [ ] **Step 3: Check whitespace and staged scope**

Run:

```bash
git diff --check
git status -sb
```

Expected:

- `git diff --check` reports no whitespace errors. Windows CRLF warnings are acceptable.
- `git status -sb` may still show pre-existing unrelated dirty files, but no accidental staged files.

- [ ] **Step 4: Manual browser verification**

Run the existing dev server or start one:

```bash
npm run dev
```

Manual checks:

- Desktop wheel from Intro moves to News and stops there.
- A second wheel gesture moves to Music.
- Fast repeated wheel gestures do not skip multiple sections.
- `ArrowDown`, `PageDown`, and `Space` move one section down.
- `ArrowUp` and `PageUp` move one section up.
- `Home` moves to Intro.
- `End` moves to Store.
- Mobile-sized viewport keeps natural scrolling.
- Opening a video modal does not trigger page section navigation from wheel or keyboard events.

- [ ] **Step 5: Report completion**

Final report should include:

- Commit hashes created during implementation.
- Test commands run.
- Build result.
- Any pre-existing dirty worktree files left untouched.
