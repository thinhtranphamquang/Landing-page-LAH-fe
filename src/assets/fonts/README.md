# Local web fonts

Vendored on 19 November 2026 from the official Google Fonts CSS endpoint. `sources.json` records each original WOFF2 URL, byte size and SHA-256. The Latin, Latin Extended and Vietnamese subsets and original declared weights are preserved. Each family includes its full SIL Open Font License in `public/licenses/OFL-*.txt`, copied into the deployed artifact and served under `/licenses/`.

- Raleway and Epilogue: shared typography, `src/styles/fonts.css`. Epilogue is required by both the existing logo and the landing newsletter heading.
- Inter: commerce typography, loaded with `src/styles/commerce-fonts.css` on commerce routes.

Normal builds use these checked-in files, with no Google Fonts network access. Vite emits fingerprinted URLs. Only the primary Latin Raleway file is preloaded; the browser requests other subsets when text needs them.

To deliberately refresh upstream fonts, run `node scripts/vendor-fonts.mjs` from the repo root. This contacts Google Fonts/GitHub and can obtain newer font versions; review the changed manifest, licenses, Vietnamese text and screenshots before accepting them. No Python tooling is required to build or deploy the site.
