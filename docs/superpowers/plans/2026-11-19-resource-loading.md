# Landing resource loading implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task; verify the whole change with a fresh reviewer.

**Goal:** Reduce first-visit resource delay and repeat-visit validation without changing the approved landing design or CMS contract.

**Architecture:** Keep React/Vite and manual routing. Optimize the existing hero and serve licensed fonts locally; emit early route-aware resource hints; defer commerce/email route code and CSS; cache only fingerprinted static assets as immutable.

**Tech stack:** React 19, Vite 8, existing Node tests and Playwright browser QA. Generated media is checked in; image/font tooling is not a runtime dependency.

**Spec:** User-approved audit and priorities in this chat, 19 November 2026. Production baseline FE release `35d00c7`, identical tree to main `ea54f86`; BE `b37296d`, Admin `d531532` READY. Investigation artifacts: ignored `output/playwright/resource-audit-*-20261119.json`. Baseline: hero 230,865 bytes, initial JS 294 kB/CSS 67 kB before transfer compression, fonts approximately 127 kB; three CMS reads. The chosen live video remains 27,831,858 bytes and is outside this implementation.

## Constraints

- Preserve Raleway, the Epilogue logo, colors, hero crop, responsive layout, accessible navigation, video guards and three concurrent CMS reads.
- Never change live CMS, video, auth, bucket, database, email or payment behavior to test.
- Preserve existing env files. API hints must derive from the same VITE_API_URL used by the client; relative /api requires no separate origin.
- Current scope is the four approved priorities. CMS image derivatives, aggregate APIs and prerendering remain later work.
- Keep code local for inspection; no merge, Production deploy or live content replacement.

## Review focus

1. Deep-linked Store/Checkout/email pages must not preload the landing hero or lose their layout.
2. Hero preload and rendered source must resolve to the same URL at desktop/mobile widths; avoid duplicate downloads and preserve crop at high DPR.
3. Local fonts must preserve Vietnamese glyphs and the approved logo; no dependency on Google requests at runtime.
4. Lazy route failure must show a usable retry path; cart state and newsletter explicit-action behavior must survive code splitting.
5. Cache headers must apply only to fingerprinted assets, never HTML/CMS/API; browser Preview cannot prove deployed Vercel headers.

## Task 1: Hero and resource discovery

Files: `src/assets/images/`, `src/components/sections/Intro.jsx`, `index.html`, `vite.config.js`, `scripts/` as needed for reproducible generation and hint checks.

- [x] Capture the old production build before editing (completed baseline: 40 Node tests; ignored before build).
- [x] Add/run a browser resource check showing the old hero is discovered after app JS and that Store does not need a hero request.
- [x] Encode WebP/AVIF alternatives from the approved original, compare quality visually; choose the smallest acceptable format(s), retain the original.
- [x] Add early home-only preload using the exact emitted hero URL and an API preconnect for an absolute configured API origin. Use one source of truth for hero URL/selection.
- [x] Verify no duplicate image request, no hero download on non-home routes, identical layout/crop, and earlier/smaller hero transfer.

## Task 2: Local licensed fonts

Files: `src/assets/fonts/`, font CSS, `index.html`, asset provenance/license documentation.

- [x] Capture baseline font requests and rendered Vietnamese/brand samples.
- [x] Obtain the currently used font versions and licenses from official Google Fonts sources. Preserve required Latin/Vietnamese subsets and weights.
- [x] Serve fonts locally with swap; keep Epilogue shared because the landing newsletter heading also uses it. Keep Inter with commerce CSS.
- [x] Verify Vietnamese accents, logo and computed text geometry; no Google Fonts network requests; preload at most the primary landing font.

## Task 3: Route JS and CSS

Files: `src/App.jsx`, `src/main.jsx`, `src/pages/`, `src/styles/`, route error/loading component if needed.

- [x] Check baseline initial bundle includes commerce/email route code and CSS.
- [x] Lazy-load non-home pages with accessible loading and chunk-error retry. Preserve current pathname/trailing-slash behavior and explicit newsletter actions.
- [x] Move only commerce/email-specific CSS into their async route graph; retain shared and mixed selectors in original relative order. Keep landing sections mounted to preserve in-flight request sharing.
- [x] Browser-check home, Store, product, cart, checkout and newsletter deep links at desktop/mobile; verify no horizontal overflow or missing styling. Simulate chunk failure and recovery.
- [x] Compare initial JS/CSS transfer and ensure three CMS requests remain.

## Task 4: Static cache and final validation

Files: `vercel.json`, tracked performance/context/handoff documentation.

- [x] Configure long browser caching only for generated fingerprinted assets; retain SPA deep-link behavior and HTML revalidation.
- [x] Run all FE Node tests and production build; run relevant local API/browser checks with no live writes.
- [x] Compare before/after builds under the same network/CPU/API conditions. Record asset bytes, hero completion and route behavior separately; do not promise a Production percentage.
- [x] Fresh independent whole-change review; resolve material findings and rerun affected checks.
- [x] Update tracked evidence and synchronized shared handoff/setup in all repositories. Verify diff, links, secrets and final working state; leave changes reviewable locally.

## Execution decisions

- User already approved the ordered proposal and instructed execution. Continue natively without another approval round.
- Work in the clean existing FE checkout on new branch `codex/landing-resource-loading`; preserve the user's running 4180/4181 comparison and sibling repositories. No extra checkout/dependency copy is needed.
- Browser/build checks cover asset, route and configuration behavior; do not add source-text assertion tests that merely mirror the implementation.

## Integration handoff — 19 November 2026

Implementation and independent review are complete. The user subsequently authorized commits, pushes and one PR into main for each repository. This supersedes the local-only implementation constraint for this handoff; merges and Production releases remain with the user. Fresh pre-PR validation: FE production build and 43/43 Node tests; BE/Admin documentation-only checks.
