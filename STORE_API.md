# Store API integration

VITE_API_URL defaults to http://localhost:3001/api. Restart Vite after changing env.
The store listing, categories and product details use server data only; API errors
never return bundled storeData samples. List 200 [] is an empty state, missing
product 404 is not-found, network/500 is an error with retry. Async list responses
are ignored after a category/page change so an old response cannot overwrite it.

SOLD_OUT disables Add to cart on the detail page. This does not validate products
already in the persisted cart or complete checkout/payment. Currency formatting
remains the existing dollar display; release currency still needs a product decision.

A page reload/new visit fetches current data after Admin edits; realtime updates
are not implemented. CMS/news/music/video curated content and newsletter/checkout
fallbacks are separate pending work and are not covered by this store change.

Validation: npm run build; node --test src/services/storeApiCore.test.js plus the
existing six regression test files. Cross-repo integration: run npm run test:db in
the sibling backend (disposable local PostgreSQL).
