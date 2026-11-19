# Resource preparation

Run these commands from the FE repository root. Generated assets are committed; these scripts are development tools, not build/deployment dependencies.

- `python scripts/prepare-hero.py`: Pillow 12.2.0 with WebP support; creates quality-82 desktop and portrait WebP files from the retained approved `src/assets/images/artist-intro.jpg`. The portrait crop retains the full source height and the existing 52% horizontal focal point. `src/assets/heroConfig.js` limits it to portrait viewports at most 900px wide and 3:4 aspect ratio.
- `node scripts/vendor-fonts.mjs`: deliberately refresh official font binaries, licenses, provenance and CSS. See `src/assets/fonts/README.md` before running.
- `resource-hints.js`: Vite plugin, not a standalone command. Reads emitted asset names so image/font hints use the same hashed URLs as the application. Its small inline script replaces the marker after viewport metadata and before blocking stylesheets/module execution. Only `/` preloads a hero image; relative API URLs need no preconnect. It never includes API credentials or paths in the hint.

Build verification: `npm run build`, then `node --test scripts/resource-build.test.js` to check early hints, route selection, emitted URLs and distributed font notices. `assets/fingerprinted/` is reserved for Vite output; never add mutable files under that path in `public/`. Browser verification must cover desktop/portrait/landscape hero selection, no duplicate hero/font downloads, no hero on commerce/email deep links, local font rendering, cart persistence and chunk-error retry. Vite preview does not apply Vercel's cache headers; validate these on a Preview deployment before merging to Production.
