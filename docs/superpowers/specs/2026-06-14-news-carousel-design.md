# LAH News Carousel Redesign

## Scope

Redesign only the landing page `News` section. The section keeps the `news` id/name and stays in the current homepage flow. The existing `Music` and `Video` sections remain below it unchanged.

## Design Goal

Make the `News` section behave like the Fuji Kaze homepage carousel: one large hero slide at a time, with a visible content type label, previous/next navigation, dot pagination, and type-specific actions.

This section is not a tabbed filter and not an automatic latest-feed layout. Slide order is curated manually in the frontend data for now. When Admin/Backend exists, the same order can come from fields such as `homeOrder`, `priority`, or an ordered API response.

## Slide Types

Each slide represents exactly one content type:

- `MUSIC`: announces a new album, EP, single, cover, or release.
- `NEWS`: announces an article, press item, tour/news update, or general written announcement.
- `VIDEO`: announces a new MV or video release.

## Shared Carousel Behavior

- Render one slide at a time.
- Previous and next arrow buttons move to the adjacent slide.
- Navigation loops from the last slide back to the first and from the first slide back to the last.
- Dot pagination shows the active slide.
- Dot pagination renders the actual number of visible slides, capped at 10.
- If there are fewer than 10 slide items, show only that number of dots.
- If there are more than 10 slide items, show only the first 10 curated slides in this section.
- Keyboard/focus states must be usable for arrows, dots, and CTA buttons.
- The layout should keep the LAH/Fuji Kaze-inspired style: minimal, large whitespace, strong media, restrained typography, no card-heavy feed UI.

## Type-Specific Layout

### MUSIC Slide

Use a two-column hero composition:

- Left: release text, large title, optional subtitle/date.
- Right: cover art or YouTube thumbnail.
- Actions:
  - `Stream`
  - `Shop`
  - `View More`

If `Stream` or `Shop` URLs are unavailable, hide only the missing button. Keep `View More` if available.

### NEWS Slide

Use the most minimal Fuji Kaze-like layout:

- Centered title.
- Date below the title.
- `View More` action below.

No image is required for `NEWS` slides.

### VIDEO Slide

Use a wide media hero:

- Large thumbnail.
- Title overlaid or placed near the media.
- Play button centered on the thumbnail.
- Actions:
  - Play opens a modal with the YouTube embed.
  - `View More` opens the configured video/news URL if available.

The modal should reuse the existing YouTube embed behavior pattern from the current `Video` section: close on backdrop, close button, and Escape key.

## Data Shape

Create a curated data array for the section, separate from the existing `newsItems`, `musicItems`, and `videoItems` if that keeps the code clearer.

Recommended item shape:

```js
{
  id: "string",
  type: "MUSIC" | "NEWS" | "VIDEO",
  title: "string",
  date: "YYYY.MM.DD",
  imageUrl: "string",
  streamUrl: "string",
  shopUrl: "string",
  viewMoreUrl: "string",
  videoUrl: "string"
}
```

Fields are optional when not relevant to the type.

## Implementation Notes

- Keep the public navigation unchanged.
- Keep `Music` and `Video` sections unchanged.
- Do not add a UI library.
- Prefer local React state in `News.jsx` unless a small hook becomes clearly useful.
- Keep video modal logic scoped to `News.jsx` or extract only if duplication becomes distracting.
- Update `src/styles/global.css` with responsive styles for desktop and mobile.
- Run `npm run build` after code changes.

## Acceptance Criteria

- The landing page `News` section displays a Fuji Kaze-style hero carousel.
- Slides can be `MUSIC`, `NEWS`, or `VIDEO`.
- Arrows and dots navigate between slides.
- Dot count equals the number of visible slides and never exceeds 10.
- `MUSIC` slides show type-specific actions.
- `NEWS` slides show title, date, and `View More`.
- `VIDEO` slides open a YouTube modal from the play button.
- Existing `Music`, `Video`, `Store`, `Checkout`, and Admin routes are not changed by this task.
