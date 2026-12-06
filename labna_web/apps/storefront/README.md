# Labna Storefront

[اقرأ بالعربية](./README.ar.md)

Labna Storefront is the customer-facing web app for a bilingual dairy store. A shopper can search the catalog, pick a pack size, check availability, and place a guest or account order with a delivery address. The app runs in the browser; the [Labna API](../api/README.md) owns prices, stock and order records. Card payments are simulated in this portfolio project.

## A visual tour

| Home | Catalog |
| --- | --- |
| ![Arabic home page with the featured dairy banner and shopping categories](../../../screenshots/platforms/storefront/home.png) | ![Arabic product catalog with category filters, sorting and product cards](../../../screenshots/platforms/storefront/catalog.png) |
| **Product details** | **Branches** |
| ![Creamy Labneh product page with pack sizes and prices in Egyptian pounds](../../../screenshots/platforms/storefront/product.png) | ![Alexandria and Cairo branch cards with maps and directions](../../../screenshots/platforms/storefront/branches.png) |

## The customer journey

| Screen | What the shopper can do |
| --- | --- |
| Home and catalog | Follow a banner, browse a category, or resume a recently viewed product. Search, sorting and availability filters live in the catalog URL, so a filtered view can be shared or revisited. |
| Product and cart | Choose a variant and quantity. Each pack size is a distinct cart line; quantities survive a reload. The cart checks the lines with the API and explains changes in price or availability before checkout. |
| Checkout and tracking | Enter an address manually or select a saved address. An optional map pin identifies the entrance separately from the address text. A successful order opens a confirmation page with its order number and status. |
| Account and branches | Manage addresses, favorites, profile and password; view order history, reorder, or request cancellation of a pending order. The public branches page shows maps, directions and opening hours without requiring sign-in. |

## How the frontend works

| Technology | Role in this storefront |
| --- | --- |
| **TypeScript, TSX and React 19** | Typed components render pages and forms. Context providers manage the cart, customer session, language, favorites and recently viewed items. The [app shell](./src/App.tsx) composes them around a shared header, navigation and page outlet. |
| **React Router 7** | Handles client-side routes such as `/products/:productId` and `/orders/:orderID`. Account routes wait for session restoration before deciding whether to show the page or redirect to login. |
| **TanStack Query 5 and Fetch** | Query keys distinguish remote results such as different catalog searches. The [API client](./src/api.ts) sends typed requests to `/api/v1` and preserves the HTTP status and application error code, so a screen can distinguish a missing product from a failed request. |
| **Zod and shared TypeScript contracts** | The [contracts workspace](../../packages/contracts/src/index.ts) supplies the same cart and checkout shapes to the browser and API. The storefront validates restored cart lines and checkout input; the server still validates the submitted order independently. |
| **HTML, CSS and localization** | The [language provider](./src/i18n.tsx) remembers the shopper’s preference and updates the document’s `lang` and `dir`. Arabic defaults to right-to-left; English uses left-to-right. [Responsive CSS](./src/styles.css), a skip link and labeled controls support narrow screens and keyboard navigation. |
| **Leaflet and OpenStreetMap** | The [storefront map](./src/LocationMap.tsx) uses the [shared Leaflet picker](../../packages/maps/LocationMap.tsx). Manual selection needs neither a Google key nor GPS. When configured, the API’s private geocoder can suggest a pin from an address or an address from a pin. |
| **Vite 8 and a service worker** | Vite serves the app in development and builds static assets for production. The [service worker](./public/sw.js), registered in production, caches the app shell and previously fetched public catalog responses. Account, cart validation and order requests remain network-only. |

## What to look for in a technical review

- **Price changes without misleading totals.** Suppose a shopper adds two packs at EGP 35 each, then returns after the price rises to EGP 38. The [cart](./src/cart.tsx) keeps the old unit price only to explain the change. The validated subtotal is EGP 76, not EGP 70. The [browser test](./e2e/journey.spec.ts) exercises this exact case.
- **Different data, different lifetimes.** A cart belongs to the browser and can survive a reload. A customer access token stays in memory; the [session provider](./src/auth.tsx) requests a fresh token using the refresh cookie. A cached product page can still help someone browse offline, but it cannot confirm a reservation or create an order.
- **A delivery pin is a choice, not a prerequisite.** The [checkout form](./src/pages/CheckoutPage.tsx) accepts a typed address and carries an optional coordinate in the order request. A shopper who declines location permission can still choose a pin manually or continue with text alone.

**Suggested walkthrough:** open the catalog in Arabic, choose an in-stock pack, add two units, and reload the cart. Switch to English to inspect the layout change, then proceed to checkout. Compare what the browser remembers with what the API validates. The [backend guide](../api/README.md) follows the same purchase into stock reservation and order fulfilment.

## Run locally

Use npm with Node.js 22.12+ on the 22.x line or Node.js 24+. From the repository root:

```bash
cd labna_web
npm ci
```

For a fresh environment, follow the [API setup](../api/README.md) to configure MongoDB, local environment variables and demo stock. With the API running on port `3001`, start the storefront in another terminal from `labna_web`:

```bash
npm run dev:storefront
```

Open [localhost:5175](http://localhost:5175). The [Vite configuration](./vite.config.ts) proxies `/api` to `http://127.0.0.1:3001` in development. Set `LABNA_API_URL` if the development backend is elsewhere. A production host must serve the built app on client-side routes and route `/api` to the backend, or supply `VITE_API_BASE_URL` at build time.

## Verify the frontend

Run these commands from `labna_web`:

```bash
npm run build -w @labna/contracts
npm run typecheck -w @labna/storefront
npm run lint -w @labna/storefront
npm run test -w @labna/storefront
npm run build -w @labna/storefront
```

[Vitest and Testing Library suites](./tests/) cover components, cart and checkout behavior, authentication, resilience and accessibility, including automated checks with `jest-axe`. For a real Chromium walkthrough, run `npx playwright install chromium` once, then `npm run e2e -w @labna/storefront`. These [Playwright journeys](./e2e/journey.spec.ts) run the production build with contract-shaped API responses and the service worker blocked: they test browser behavior independently of the live backend.
