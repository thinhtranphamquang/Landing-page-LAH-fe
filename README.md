# LAH Public Website — artist website and digital store

Public frontend of [leeanhhuy.com](https://www.leeanhhuy.com), the official website of the artist Lee Anh Huy: news, music and video sections, a newsletter, and a store that sells digital PDF sheet music paid by bank-transfer QR.

- **Live site:** https://www.leeanhhuy.com
- **Status:** in production since November 2026.
- **Related repos:** [backend API](https://github.com/thinhtranphamquang/Landing-page-LAH-be) · [admin console](https://github.com/thinhtranphamquang/Landing-page-LAH-admin)

## Why it exists

Before the website, the artist sold PDF files by hand: chat with each buyer, wait for a bank transfer, then send the file manually. The store lets customers buy at any time and receive their files by email automatically, while the artist's team updates content from the admin console instead of asking a developer.

## Architecture

```mermaid
flowchart LR
  U["Visitor"] --> FE["Public website<br/>React + Vite on Vercel"]
  FE -->|REST /api| API["Backend API<br/>Express + TypeScript"]
  FE -->|images, video teasers| CDN["Cloudflare R2 CDN"]
  AD["Admin console"] -->|publishes content| API
```

The website holds no business logic for prices or payments: every price is recalculated by the backend, and payment status comes only from the backend.

## Features

- **Landing page:** hero, News, Music and Video sections built from Published CMS content. Background videos are short muted MP4 loops with poster fallback, paused when offscreen or when a modal is open.
- **Store:** product list and product pages, cart kept in `localStorage`, checkout with customer details and payment method.
- **Checkout:** the backend returns a bank-transfer QR code; the page polls the order status until it is paid or expired, and pauses polling while the tab is hidden.
- **Safe retries:** each checkout attempt sends an `Idempotency-Key`, so a double click or reload does not create a second order.
- **Newsletter:** sign-up form plus confirm and unsubscribe pages that act only on an explicit button press.
- **Refund policy page** for the store.

## Engineering notes

- **Routing without a router library:** `src/App.jsx` maps paths to pages manually, which keeps the bundle small for a site with few routes.
- **Code splitting:** Store, Product, Checkout, Refund Policy and Newsletter pages are lazy-loaded, so landing-page visitors do not download commerce code.
- **API clients with tests:** each `*ApiCore.js` service validates the response shape before the UI uses it; these contracts are also pinned by the backend test suite.
- **Real errors, no mock data:** when the API fails, the UI shows an error or empty state instead of falling back to sample content.
- **Accessibility:** one accessible H1, keyboard focus states and `prefers-reduced-motion` support.

## Tech stack

React 19 · Vite · plain CSS · Axios · `qrcode` · Vercel

## Project structure

```text
src/
  App.jsx        manual routing and lazy-loaded pages
  pages/         Home, Store, Product, Checkout, Refund Policy, Newsletter actions
  components/    layout, landing sections and UI elements
  context/       CartContext (cart state in localStorage)
  hooks/         section snapping, newsletter form, cookie consent...
  services/      API clients (content, store, checkout, newsletter)
  utils/         CMS normalization, checkout session helpers
  styles/        global and section CSS
```

## Getting started

Requires Node.js 22 and a running backend (see the backend repo).

```bash
npm ci
cp .env.example .env.local   # VITE_API_URL must end with /api, e.g. http://127.0.0.1:3001/api
npm run dev
npm run build
```

Only public values belong in `.env.local` (API URL, Supabase URL). No backend secrets are ever bundled into the frontend.

## Tests

```bash
npm test                          # 68 API client and utility tests (node:test)
```

## Deployment

Deployed on Vercel. The `release` branch is production (`www.leeanhhuy.com`); `main` builds preview deployments.

## How it was built

Built by Tran Pham Quang Thinh with AI coding agents (Claude Code, Codex): I defined the requirements and design rules, wrote task specs, and reviewed every change before merging.

Internal notes for maintainers are in [docs/DEVELOPMENT_NOTES.md](docs/DEVELOPMENT_NOTES.md).
