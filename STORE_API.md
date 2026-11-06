# Public API integration — 2026-11-06

`VITE_API_URL` defaults to `http://localhost:3001/api`; restart Vite after changing
it. The tracked local .env only contains this public URL and now uses port 3001.
Backend, Admin and Public are three separate sibling repos.

Store categories/products come only from the server. Lists can be 200 []; missing
product is 404; API errors show retry instead of bundled samples. Product reads
preserve description, availability, shipping notes, fixed ID and `delivery_type`.
Prices are whole VND. SOLD_OUT blocks add-to-cart. Persisted cart entries are
sanitized, but cached display data never authorizes payment.

Checkout sends only product IDs/quantities to POST `/checkout/quote`. It displays
current server prices and rejects missing/sold-out products, invalid quantities or
duplicate IDs. Digital products have no shipping; physical/mixed carts are VN-only,
with unknown shipping and final total until shipping rules are set. No customer
PII is collected while payment is closed. No local checkout queue or fake payment
success. MoMo is selected, but no merchant credentials, orders, signed IPN or PDF
email delivery are connected; payment stays disabled.

CMS News/Music/Video reads only Published entries. NEWS combines all three kinds,
sorts dates and displays up to 10. Empty/error states retain the section anchor,
with retry on errors and no curated fallback. Images in `/api/media/` resolve
against the API origin; private drafts are not exposed by the backend. Admin
updates become visible on reload/new visit, not realtime push.

Newsletter POST `/newsletter` records a Pending request in DB. Only explicit
`accepted: true` is success; there is no localStorage fallback, inbox promise or
invented verification deadline. Resend is selected; sender domain and email integration are still pending.

Validation: `npm run build`; all src `*.test.js` with `node --test` (50 tests).
Backend `npm run test:db` runs sibling service cores against local PostgreSQL.
Browser CMS/newsletter checked live Supabase; checkout digital/mixed cart checked
on separate local QA ports 3002/5175. Not a completed payment or production release.
