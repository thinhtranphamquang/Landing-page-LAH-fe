# Fuji Kaze → LAH landing reference audit

Observed 7 November 2026 at [fujiikaze.com](https://fujiikaze.com/), using the user-supplied [clone-website workflow](https://github.com/JCodesMore/ai-website-cloner-template/blob/master/.agents/skills/clone-website/SKILL.md), reference checkout `ee3f5a2`. This is a visual/interaction reference, not an import of Fuji content or application code.

## Scope and ownership

| Reference area | LAH destination | Existing implementation owner |
| --- | --- | --- |
| Homepage hero | `/#intro` | `Home.jsx`, `Intro.jsx`, shared landing styles |
| Homepage mixed news carousel; `/news-article/` navigation | `/#news` | `News.jsx`; existing CMS transforms/services |
| Homepage music; `/music/` navigation | `/#music` | `Music.jsx`; existing Published API |
| Homepage featured video; `/video/` navigation | `/#video` | `Video.jsx`, existing `YouTubeEmbed`/`VideoModal` |
| Homepage newsletter; `/newsletter/` navigation | `/#newsletter` | `Newsletter.jsx`, existing form hook |
| `/#Store` and external shop links | `/#store`, `/store?category=music`, `/store?category=merch` | `Store.jsx`; existing store routes retained |
| TOUR, GALLERY, PROFILE, source detail pages | Excluded | No new LAH routes or backend modules |

Root implementer owns shared navigation, Home and global styles. This audit owns only this document and ignored evidence files. Existing `/store/product/*`, `/store/checkout`, `/newsletter/confirm` and `/newsletter/unsubscribe` remain LAH routes, with their current contracts.

## Observed rules

- Source is a WordPress theme with custom scroll containers (`#scrollOuter`, `#scrollInner`); it is not a Framer page. `window.scrollY` stays zero while the scene moves. Measurements therefore use element rectangles, not only document scroll position.
- Order: full-height artist photograph → mixed carousel → MUSIC → full-bleed VIDEO → TOUR → GALLERY → PROFILE → NEWSLETTER → STORE → footer. Most scenes occupy one viewport; TOUR extends beyond one screen. Wheel gestures advance and reverse scenes. Do not copy the extra source sections into LAH.
- Body and headings actually use `akzidenz-grotesk-next-pro, dnp-shuei-gothic-kin-std, sans-serif`. Earlier project notes describing Raleway as Fuji's live font are outdated. LAH retains its available, Vietnamese-capable Raleway; no proprietary font files were downloaded.
- Computed source off-white is `rgb(232,239,239)` (`#e8efef`); lime is `#e4ff9c`, main heading ink `#2d2d2d`. Large irregular organic silhouettes bridge background fields. Flat content surfaces, unframed artwork and generous space dominate.
- Desktop logo and rails stay fixed over sections. At 1440×900 the source logo is x37/y38, 200×195px; nav links start at x48 with approximately 47px row spacing. Text itself is inset to x64. Social rail sits near the right edge. Source logo differs from LAH and is not reused.
- At 1440×900 the carousel label is centered at y54, 28px/400; feature artwork occupies about x775–1138/y269–632. The text/action group is left of the artwork. The MUSIC section heading is 90px/500 with 90px line-height and -0.9px tracking, near y109. Large cover images form a horizontal strip, partially continuing beyond the viewport.
- At 1920×1080 geometry scales: source logo 267px wide at x49/y51; section heading 120px; carousel label 37.3px. This is proportional scaling, not a fixed 1440px canvas.
- At 768px the mobile layout is already active: logo 82px, section title 32px, carousel label 16px. At 390×844 the carousel places centered copy above a 248px artwork, dots below, with arrow beside the artwork. It does not shrink the desktop two-column layout. Mobile menu is a full-screen pale panel with left-aligned ~32px navigation and a close control top right; desktop side rails disappear.
- Featured VIDEO uses a full-scene moving image, a darkened overlay and centered white title/play control. LAH's working muted preview, visible player controls, Referer override and separate sound modal take precedence over exact source overlay positioning.
- Source NEWSLETTER is a dark charcoal surface with lime organic shapes and a centered narrow form; at desktop the inputs are about 458px wide. Its mobile section grows to about 1036px in an 844px viewport to fit the form. STORE is a full-bleed product photograph with a centered large title and two dark category pills. LAH has no products yet: do not invent product photography, availability or links.

## Interaction evidence

| Trigger | Observed result | LAH adaptation |
| --- | --- | --- |
| Desktop wheel down repeatedly | Scene advances, fixed rails persist; reaching bottom reveals footer | Retain existing desktop section navigation and make footer reachable |
| Reverse wheel | Returns to preceding scene | Verify reverse navigation after redesign |
| Carousel next / previous | Changes content type and restores first slide; transform+opacity transition declared 1.2s | Keep CMS order, finite real slides and accessible controls; shorter motion is intentional |
| NEWS headline hover | Background becomes rgba(118,118,118,.8), text white | Provide matching keyboard focus treatment and Vietnamese-safe line-height |
| Mobile hamburger / close | Full-screen menu opens/closes | Keep current five LAH destinations; add focus/Escape handling |
| PageDown during source carousel sample | No section advance observed | Do not copy this limitation; verify LAH keyboard behavior independently |

The source cookie banner remained visible during inspection; no consent was submitted and no newsletter or shop transaction was performed. Some screenshots therefore include the source's cookie overlay. No external destinations were rewritten or source media downloaded into the LAH runtime.

## Evidence and limits

All image/result artifacts are local and Git-ignored in `output/playwright/`:

- `reference-redesign-1440-hero.png`, `...1440-wheel-1.png` through `...1440-wheel-9.png`: desktop page from hero through footer; `...1440-reverse.png` captures reverse navigation.
- `...1440-carousel-active.png`, `...1440-carousel-news-settled.png`, `...1440-news-hover.png`: click transition and hover states.
- `...1920-hero.png`, `...1920-carousel.png`: wider viewport.
- `...768-hero.png`, `...768-carousel.png`: tablet mobile layout.
- `...390-hero.png`, `...390-carousel.png`, `...390-menu.png`: mobile initial/carousel/menu.
- `...390-wheel-2.png`, `...390-wheel-3.png`, `...390-wheel-8.png`, `...390-wheel-9.png`: mobile MUSIC, VIDEO, NEWSLETTER and STORE.
- `reference-redesign-audit-result.txt` and `reference-redesign-controls-result.txt`: computed typography, rectangles, observed media URLs, transition state.

No document horizontal overflow was observed in the measured 1440/1920/768/390 samples. Desktop and mobile-size scrolling used real mouse wheel input; touchscreen gestures and every source detail route were not exercised. The audit does not certify pixel equivalence, source accessibility or performance. Compare rendered LAH sections at matching viewport/state, using LAH content and assets, before accepting the implementation.
