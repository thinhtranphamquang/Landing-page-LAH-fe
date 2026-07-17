# LAH Section Scroll Snap Design

## Context

The public LAH landing page is inspired by fujiikaze.com. The current page uses full-height sections, but browser scrolling can stop between sections or overshoot past the next section. Fuji Kaze feels more controlled: each scroll gesture lands on one full section with a smooth transition.

Fuji Kaze appears to use a JavaScript-controlled multipage layout with section-height panels and scroll-to behavior, not just native browser scrolling.

## Goal

Implement a Fuji Kaze-like section snap experience for the public landing page:

- Desktop should feel close to Fuji Kaze.
- Mobile should remain easier to use and less aggressively locked.
- A single wheel gesture should move to at most one section.
- The page should not overshoot into the next section while an animation is already running.
- Existing public navigation and section order must remain unchanged.

## Recommended Approach

Use a hybrid approach:

- CSS provides section sizing and a safe snap baseline.
- JavaScript controls desktop wheel and keyboard navigation between sections.
- Mobile and touch-heavy viewports keep native scrolling with lighter snap behavior.

This gives the Fuji Kaze-style controlled feeling on desktop without making mobile gestures frustrating.

## Desktop Behavior

Desktop applies when the viewport is wide enough for the current fixed sidebar layout.

- Intercept `wheel` events only on the landing page.
- Detect the scroll direction from `deltaY`.
- If the current gesture passes a small threshold, navigate to the next or previous section.
- Lock additional wheel-triggered navigation while the current animation is running.
- Animate with `scrollIntoView` or equivalent smooth scroll.
- Duration target: about `700ms` to `900ms`.
- Keyboard support:
  - `PageDown`, `ArrowDown`, and `Space` move to the next section.
  - `PageUp` and `ArrowUp` move to the previous section.
  - `Home` moves to the first section.
  - `End` moves to the last section.
- Clicking sidebar navigation still moves directly to the selected section.

## Mobile Behavior

Mobile should not be hard-locked.

- Do not intercept normal touch scroll.
- Keep section sizing responsive.
- Allow native browser scroll to handle momentum.
- CSS snap can be used lightly if it does not fight user gestures.

## Reduced Motion

When `prefers-reduced-motion: reduce` is active:

- Do not run custom animated snapping.
- Allow direct or instant section jumps.
- Avoid locking user scroll input.

## Boundaries

This work only applies to the public landing page route.

Do not change:

- Store page behavior.
- Checkout behavior.
- Admin routes.
- Navigation item list.
- News carousel slide behavior.

## Testing

Add focused tests around the section snap utility logic:

- Next section calculation.
- Previous section calculation.
- Clamping at first and last section.
- Wheel threshold behavior.
- Disabled behavior for reduced motion or mobile mode.

Run:

- `node --test` for the new utility tests.
- Existing carousel/style tests.
- `npm run build`.

## Confirmed Decisions

Decision confirmed by the user:

- Desktop should mimic Fuji Kaze closely.
- Mobile should remain more natural and less aggressively locked.
