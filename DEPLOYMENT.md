# Vercel deployment — updated 08/11/2026

Current source/cloud evidence and outstanding acceptance are in
[the cross-repo handoff](docs/PROJECT_HANDOFF.md). Do not repeat old fixes based on
historical deployment notes.

- Project: `landing-page-lah-fe`, team `2709tbbs-projects`.
- Domain: `leeanhhuy.com` redirects to `www.leeanhhuy.com`.
- Production Branch currently **release**, not main. Merging only into main creates
  a Preview; it does not update the public domain. Review/merge the fix into main,
  then release when ready. Do not revert to the old release tree.
- Production env: `VITE_API_URL=https://api.leeanhhuy.com/api`.
  Vite embeds this at build time; changing env requires a new deployment.
- `vercel.json` serves index.html on deep links. Check `/newsletter/confirm`,
  `/newsletter/unsubscribe`, `/store` after deployment.
- Use staged production deployment (`--prod --skip-domain`), check it, then promote.
  API backend must be healthy first. Do not disable Deployment Protection.
- CMS now has real records (08 Nov setup snapshot: 3 total, not a live count).
  Public renders Published only; an empty list can still be valid. Manage content
  through Admin and never add fake fallback data to hide API errors.
- CLI source uploads exclude `.env*`; configure Vercel env separately. No Resend,
  DB credentials, signing secret or service-role key belongs in this application.
- Existing immutable Preview URLs keep their old build-time configuration. Use a
  newly built Preview for subsequent review; do not expect old URLs to rebuild.
