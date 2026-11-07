# LAH landing redesign — 7 November 2026

User-approved React/Vite redesign, based on the [Fuji Kaze homepage](https://fujiikaze.com/) and the [clone-website workflow](https://github.com/JCodesMore/ai-website-cloner-template/blob/master/.agents/skills/clone-website/SKILL.md). The user reviewed the Hero/NEWS prototype and chose **“Giữ hướng hiện tại”** during implementation.

## Follow-up: faster scroll and full-section video background

The user subsequently requested faster scrolling and the reference screenshot's video treatment. This supersedes the 480ms/video-panel design described below:

- Snap now240ms with80ms release delay (previous480+160). RAF uses instant scroll writes so global CSS smooth scrolling does not add a second animation to every step. A browser measurement reached the next section in212.6ms within2px tolerance.
- VIDEO covers the entire section with the real video, a dark overlay, centered NEW VIDEO/title/Play. Background crops to cover; NEWS/MUSIC artwork remains contain. The default preview range is0–15seconds; no CMS metadata/content changed.
- Direct teaser MP4/WebM is preferred and loops at15s or its earlier end. Otherwise a lazy [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) player controls the short muted preview. Iframe Referer is preserved. Play opens the existing full-video modal, with sound and without start/end bounds. Pause/Start background and poster fallback remain available; reduced motion starts static, and offscreen/hidden/modal stop background playback.
- View More and a LAH video-list route are intentionally deferred as requested. No outbound Fuji navigation or placeholder button was added.
- Build and37/37 unit tests passed.21/21 focused browser checks passed, including actual muted playback across a loop (14.53s→1.47s), modal separation/focus, reduced motion, Pause/offscreen and375/768/1440/1920 layouts. Evidence: `output/playwright/video-background-qa-result.txt`, `video-background-desktop.png`, `video-background-mobile.png`.
- Additional6/6 browser checks passed: MP4 muted/no-controls and15s loop, broken teaser→YouTube, blocked API→poster/Play, retry after API recovery, and actual full modal playback with sound (`paused=false`, `muted=false`,2.44s). These teaser/network fixtures only existed in browser responses. Evidence: `output/playwright/video-background-fallback-result.txt`.
- Browser preview uses the existing read-only local proxy. No Production content, DB, newsletter or hosting configuration changes.

## Scope and design

- Baseline: `origin/release` at `9583bd2`, after identity PR13/main→release PR14. Branch: `codex/landing-redesign`.
- Public FE only. React19/Vite8, existing Raleway/LAH logo, stage photograph and real Published CMS content. No new dependencies, source artwork/font downloads, Next/Tailwind migration or API changes.
- Full-height artist Hero, fixed desktop rails, organic lime NEWS carousel, individual MUSIC releases, muted VIDEO preview/sound modal, unboxed newsletter form, typographic Store entry and useful footer.
- Mobile uses a full-screen menu, content-led heights and natural scroll. Desktop snap is 480ms only when all sections fit the viewport; long content/short screens/reduced motion retain normal scrolling. Menu focus, Escape, destination focus and footer access are explicit.
- The five existing navigation destinations remain. Reference detail pages, TOUR/GALLERY/PROFILE are excluded. Full route mapping and measured source behavior: [reference audit](research/fuji-reference-audit.md).

## Preserved behavior

CMS services still filter Published content and expose loading/error/retry/empty states. MUSIC does not infer an MV from its stream URL; optional actions only appear for supplied links. Pagination shows distinct releases rather than repeating artwork. VIDEO keeps visibility-based muted playback, Pause/Start, reduced motion, YouTube Referer override, fallback external link and accessible modal. Newsletter still requires explicit signup and email confirmation. Store, product, cart, checkout, confirmation and unsubscribe pages keep their existing routes/contracts. Payment remains closed. No Admin/BE runtime, database, content or email changes were made.

The landing footer no longer presents a nonfunctional language picker or placeholder legal links. Apple Music is hidden until a real URL exists. The cookie notice accurately describes browser storage/embedded video and uses “Got it”/“Dismiss”; this is not a new consent-management implementation.

## Verification and evidence

- Final `npm run build`: PASS; main JS293.81kB /94.17kB gzip, CSS67.66kB /13.20kB gzip. `node --test` over tracked `src/**/*.test.js`: **37/37 PASS**. `git diff --check`: PASS.
- Chromium rendered checks at1920×1080,1440×900,1024×768,768×1024,430×932,390×844,375×812 and1440×600: no document horizontal overflow, Hero matches viewport, all five sections navigable. Additional900/901/910/920px checks confirm the exact mobile/desktop boundary.
- Browser main run:82/85 checks passed; three wheel assertions were inconsistent in the long run. Focused fresh-page measurements then passed:1440×900 scroll0→900→0;1440×600 naturally scroll600→750.4 within the tall NEWS section. No runtime exception was observed. Evidence is retained rather than rewriting the initial failures.
- Edge run:17/18 passed; the synthetic gesture convenience command did not scroll. A subsequent native Chrome touchStart/touchMove/touchEnd sequence passed (0→572px). This is emulation, not physical-device testing.
- Real YouTube preview was playing at4.53s with `paused=false`, `muted=true`; Pause removes the iframe. NEWS/VIDEO modal open/close, Referer policy, Escape/focus restore and reduced-motion manual playback passed. Mobile video remains inside24px gutters (width312px at375 viewport with scrollbar).
- Mocked7-release MUSIC list verifies pagination, separate Stream/MV/Shop, previous/next boundaries and no Draft leakage or duplicated cards. Newsletter browser validation,503 preservation of input and202 confirmation message passed using mocked POST responses. Real empty Store, Checkout isolation, missing-token newsletter deep link and mocked CMS error/empty states passed.

The dedicated local preview at `http://127.0.0.1:5175/` reads the real public API through a temporary read-only proxy. Production CORS does not allow that development origin directly. The proxy permits GET/HEAD and blocks API writes; newsletter acceptance/error checks use intercepted browser responses. No Production newsletter email was sent for this redesign.

Evidence files in the local workspace (ignored by Git):

- `output/playwright/redesign-desktop-intro.png`
- `output/playwright/redesign-desktop-news-music.png`, `redesign-desktop-news-article.png`
- `output/playwright/redesign-mobile-news-music.png`, `redesign-mobile-menu.png`
- `output/playwright/redesign-{375,768,1920}-{news,music,video,newsletter,store}.png`
- Source comparisons: `output/playwright/reference-redesign-*`.
- Browser script/report: `output/playwright/redesign-qa.cjs`, `redesign-qa-result.txt`.
- Focused follow-ups: `redesign-scroll-diagnostic.txt`, `redesign-edge-qa-result.txt`, `redesign-input-final.txt`.

The old CSS/source-string snapshot suites (16 assertions) described superseded layout and were removed. Data/behavior unit tests remain; the snap constants were updated to the new breakpoint/timing. Browser verification covers rendered layout and interactions rather than matching class-name strings.

## Deliberate differences and remaining limits

This is an adaptation, not a pixel-identical clone. LAH retains its smaller logo, Raleway, off-white `#f2f2f2`, own media, five-section navigation, readable video controls and actual newsletter/commerce contracts. Fuji uses Akzidenz/DNP, different media/sections, a dark newsletter and product photography. No product photos/inventory were invented for LAH's empty store. NEWS poster choice follows CMS even when the uploaded poster differs from the video's title.

Desktop/mobile screenshots were compared at matching viewports; responsive browser emulation is not testing on physical iOS/Android devices. Google search presentation still depends on recrawl and Google's title/site-name selection. This redesign does not alter the approved title `Lee Anh Huy` or site name `Lee Anh Huy OFFICIAL SITE`.

## Release

Only FE needs a PR. Review/merge `codex/landing-redesign` → `main` using **Create a merge commit**, then FE `main` → `release` using the same method. FE Production Branch is `release`. Backend/Admin require no merge for this change. Verify the new Production commit and public domain after release; local QA/Preview READY alone is not Production acceptance.

Normal development remains `npm run dev` with `VITE_API_URL` configured for the intended API. The temporary read-only preview server is specific to this review session and is not shipped in the application.
