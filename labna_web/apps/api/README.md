# Labna Commerce API

[اقرأ بالعربية](./README.ar.md)

Labna is a bilingual dairy storefront. This backend is the common source of catalog, price, stock and order data for the React storefront, the staff dashboard, and the React Native and SwiftUI apps. It is a working e-commerce portfolio project: checkout and inventory changes are persisted in MongoDB; card payments are simulated.

## What to review first

| Engineering question | Where to look |
| --- | --- |
| Two shoppers try to buy the last carton. Which order can succeed? | [Checkout and order transitions](./src/orders.ts): the server checks branch stock and reserves units in the same transaction that creates the order. |
| A manager receives a delivery and retries the stock adjustment after a timeout. Could it be counted twice? | [Inventory service](./src/inventory-service.ts): the same command replays its stored response; reusing the key with a different payload returns a conflict. |
| Why might the dashboard show two orders by status but only one sale? | [Dashboard queries](./src/dashboard.ts): status counts include cancellations, while sales, average order value and branch rankings exclude them. |
| How are those rules verified? | [HTTP integration tests](./tests/api.test.ts) exercise checkout, role restrictions, stock movements, status changes and analytics against a temporary MongoDB replica set. |

## Architecture and technology

The backend runs as **one Node.js service**. [server.ts](./src/server.ts) validates configuration, connects to MongoDB, checks that it is a replica set, initializes collections and indexes, then starts listening. [app.ts](./src/app.ts) assembles the Express app separately, so tests can send real HTTP requests through the same middleware and routers without starting the deployment entry point.

| Technology | Job in this backend |
| --- | --- |
| TypeScript, Node.js and Express 5 | TypeScript describes the data used by handlers and services. Node runs the compiled JavaScript; Express routes HTTP requests and applies validation, access checks and error handling. |
| Zod 4 and npm workspaces | The [shared contracts](../../packages/contracts/src/index.ts) define schemas and derive TypeScript types. The API validates incoming JSON at runtime; the web clients can use the same field names and constraints. |
| MongoDB and Mongoose 8 | [Models and indexes](./src/database.ts) cover catalog records, orders, inventory, stock movements, accounts and sessions. A unique `(branchID, variantID)` pair identifies each inventory row. Transactions tie changes across collections together. |
| Argon2 and `jose` | Argon2 hashes passwords. `jose` signs and verifies short-lived JWT access tokens. Refresh tokens rotate in HttpOnly cookies; the database holds their hashes and revocable sessions. |
| Luxon and private Nominatim | Luxon handles branch-local opening hours. Optional Nominatim converts an address to coordinates or suggests an address for a pin. It does not serve map tiles, and choosing a pin manually does not require it. |
| Vitest, Supertest and `mongodb-memory-server` | Vitest runs the suites, Supertest drives the HTTP interface, and a temporary MongoDB replica set exercises actual database transactions separately from local demo data. |

## Follow an order through the system

1. **Validate the cart.** `POST /api/v1/cart/validate` checks the requested products, variants and quantities. This is a preview, not a reservation: stock can change before checkout.
2. **Place the order.** `POST /api/v1/orders` accepts guest or authenticated checkout. The server resolves the branch, rereads published products, active variants, prices and stock, and computes the total in integer minor units (e.g. `3500` = EGP 35.00). It applies the delivery fee and any supported demo discount rather than trusting a total from the client.
3. **Reserve stock atomically.** Available stock is `onHand - reserved`. Checkout increments `reserved`, records the inventory movements, and saves the order in one transaction. A failure on another item rolls the transaction back. The order stores a snapshot of product names, quantities, prices and delivery address, so later catalog or address edits do not rewrite its history.
4. **Fulfil or cancel.** The normal path is `pending → confirmed → preparing → ready → completed`, with an optional `out_for_delivery` step after `ready`. Completion reduces both on-hand and reserved units. Cancellation releases the reservation. The server records the actor and time of each transition and rejects invalid transitions. A signed-in customer can request cancellation of their own pending order.

**Concrete example:** a branch has five units on hand and two reserved. Three are available. A four-unit checkout returns `409 INSUFFICIENT_STOCK`; reserving the remaining three leaves five on hand but zero available. Manager stock adjustments use both a record `version` (to detect stale edits) and a UUID `Idempotency-Key` (to recognize retries). This retry guarantee is specific to inventory adjustments, not general order creation.

## API guide

Default base URL: `http://localhost:3001/api/v1`. Paths below are relative to `/api/v1`; these are representative entry points. The [router registrations](./src/app.ts) show the access policy for each family.

| Audience | Endpoints and responsibilities |
| --- | --- |
| Public catalog | `GET /store`, `/categories`, `/products`, `/products/:id`, `/banners`, `/branches`, `/branches/:id`. Published products expose localized content and variants; branch details include location and hours. |
| Cart, orders and maps | `POST /cart/validate`, `POST /orders`, `GET /orders/:id` (also accepts the order number), `POST /maps/lookup`. Public order lookup removes precise delivery coordinates. |
| Customer | `POST /customer/auth/register`, `/login`, `/refresh` and `/logout` under the same auth prefix. Authenticated `/customer/me`, `/customer/addresses`, `/customer/favorites` and `/customer/orders` operate on the signed-in account. |
| Staff and managers | Staff sign in at `POST /staff/auth/login`. Active staff may read `GET /admin/inventory`. Stock adjustments, movement history and threshold changes require a manager, as do catalog administration, `/admin/settings`, `/admin/orders`, `/admin/customers` and `/admin/dashboard`. |

**Session boundaries.** Customer and staff tokens have different audiences and are checked against active sessions. Protected requests use `Authorization: Bearer <accessToken>`. Cookie authentication checks the configured origin; production cookies are Secure. Helmet sets security headers, CORS limits web origins, and rate limits apply to requests and authentication attempts. See [staff auth](./src/auth.ts) and [customer auth](./src/customer-auth.ts).

**Response conventions.** A normal JSON success contains `data` and `meta.requestID`; an application error contains `error.code`, `error.message`, optional `error.details`, and `meta.requestID`. The request ID is also sent in `X-Request-ID`. Supported lists return `meta.nextCursor`; cursors are signed and tied to the query. Public catalog reads support `ETag` / `If-None-Match` for `304 Not Modified`. The [live OpenAPI 3.1 document](http://localhost:3001/api/v1/openapi.json) describes part of the API; consult the routers and shared contracts for remaining operations.

## What the manager's charts measure

`GET /api/v1/admin/dashboard?from=…&to=…` aggregates orders by creation time. **Revenue is the total value of non-cancelled orders, including delivery and after discounts; it is not a measure of cash collected.** Average order value uses the same orders. The API returns an equal-length previous period, daily and ISO-week sales in UTC, the top five branches by revenue and up to ten products by units sold. Stock warnings, by contrast, count **current branch–variant records**, not unique products or historical stock for the selected dates.

## Run and verify locally

From the repository root, use Node.js 22.12+ on the 22.x line or Node.js 24+, npm and Docker Compose:

```bash
cd labna_web
npm ci
docker compose up -d --wait mongo
test -f apps/api/.env || cp apps/api/.env.example apps/api/.env
```

In `apps/api/.env`, set `MONGODB_URI`, `WEB_ORIGINS` and `MEDIA_ORIGINS` for your environment. Generate `JWT_SECRET` and `CURSOR_SECRET` **independently** with `openssl rand -hex 32`. The [example configuration](./.env.example) lists the settings. For a **new local demo database**, also set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (at least 12 characters), then run `npm run seed`. Set `SEED_STOCK_ON_HAND` above zero if the demo needs stock available for checkout. Seeding writes demo data and is not a routine startup step.

```bash
npm run dev:api
```

From a second terminal:

```bash
curl -s http://localhost:3001/health/ready
curl -s 'http://localhost:3001/api/v1/products?limit=2'
```

`/health/live` reports process liveness; `/health/ready` also checks database connectivity. From `labna_web`, run `npm run build -w @labna/contracts` followed by `npm run test -w @labna/api` to run backend tests, or `npm run typecheck` to check the workspace. The first test run may download a MongoDB binary. For an interactive demo, run `npm run dev:storefront` (port `5175`) and `npm run dev:admin` (`5174`) in separate terminals.

**Scope:** cash on delivery and simulated card success/failure are implemented; there is no live payment gateway, SMS OTP or media upload service. Private geocoding is optional and needs its own index. See the [workspace guide](../../README.md) for the maps profile and local development setup.
