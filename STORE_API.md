# Public API integration — updated 2026-11-27

See [current handoff](docs/PROJECT_HANDOFF.md) and
[new-device setup](docs/NEW_DEVICE_SETUP.md) for current Git/cloud state.

`VITE_API_URL` defaults to `http://localhost:3001/api`; restart Vite after changing
it. The tracked `.env.example` documents this public URL and port 3001;
machine-specific `.env` files are ignored and must be configured separately.
Backend, Admin and Public are three separate sibling repos.

Store categories/products come only from the server. Lists can be 200 []; missing
product is 404; API errors show retry instead of bundled samples. Product reads
preserve description, availability, shipping notes, fixed ID and `delivery_type`.
Prices are whole VND. SOLD_OUT blocks add-to-cart. Persisted cart entries are
sanitized, but cached display data never authorizes payment.

Checkout (updated 27 Nov; the store sells digital products only) sends only
product IDs/quantities to POST `/checkout/quote`, which returns current server
prices and the enabled `paymentMethods`; missing/sold-out products, invalid
quantities or duplicate IDs are rejected (`CART_CHANGED` re-quotes automatically).
POST `/checkout` (Idempotency-Key) sends contact email, name, optional phone and the
chosen `paymentMethod` (SEPAY/VIETQR) and returns an order with QR payment data;
the page polls GET `/checkout/orders/:id?token=` until paid. The PDF is delivered
only by backend email after payment is confirmed; the browser never delivers it.
503 `CHECKOUT_NOT_READY` is shown as a real error. No local checkout queue or fake
payment success. Code: `src/services/checkoutApiCore.js`, `src/pages/CheckoutPage.jsx`.

CMS News/Music/Video reads only Published entries. NEWS combines all three kinds,
sorts dates and displays up to 10. Empty/error states retain the section anchor,
with retry on errors and no curated fallback. Published media URLs from the API point at the public CDN bucket; legacy `/api/media/` paths resolve
against the API origin; private drafts are not exposed by the backend. Admin
updates become visible on reload/new visit, not realtime push.

Newsletter POST `/newsletter` records a Pending request and queues a Resend
confirmation email. Only explicit `accepted: true` is success; no local fallback
or proof of inbox delivery. `/newsletter/confirm` and `/newsletter/unsubscribe`
are public UI routes; their links carry a signed token in the URL fragment.
Opening a link does not change consent. An explicit button POSTs `{token}` to
the matching API action, requires the expected server state, then clears the fragment.
Confirmation expires in 24 hours. Duplicate signups have a one-hour address cooldown;
they do not reactivate an unsubscribed contact. No campaigns are sent by this UI.
Backend sender/key/token secret stay private. Local links use the configured local
origin; Production uses `https://www.leeanhhuy.com` and the HTTPS API domain.

Historical validation (06 Nov): `npm run build`; all src `*.test.js` with `node --test` (51 tests).
Backend `npm run test:db` runs sibling service cores against local PostgreSQL.
Browser CMS/newsletter checked live Supabase; checkout digital/mixed cart checked
on separate local QA ports 3002/5175. Not a completed payment or production release.
Newsletter confirmation/unsubscribe also checked at 375px/1440px with local DB;
GET remains Pending, button confirms Active, unsubscribe persists, invalid links
show errors. Resend accepted one authorized live test; the user confirmed Gmail
receipt and the live Supabase contact became Active after their confirmation.
