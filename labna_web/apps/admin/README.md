# Labna Admin Dashboard

[اقرأ بالعربية](./README.ar.md)

Labna is a multi-branch dairy store. Its admin dashboard is the staff web app for running the store: a manager can see which branch is running low on a particular pack size, record a delivery, update the catalog customers see, and follow an order through fulfilment. The dashboard and customer storefront use the same commerce API, so the quantities and orders on screen come from the store database.

The dashboard interface is **Arabic, with a right-to-left layout**. Staff can edit Arabic and English catalog content side by side. This is a full-stack portfolio project with persistent store data and simulated card payments.

## A tour of the dashboard

### Performance overview

Choose a date range to compare revenue, non-cancelled order count and average order value with the preceding period of the same length. Switch the sales chart between days and weeks, inspect the order-status breakdown, or see which branches lead by revenue and which products lead by units sold. Revenue includes delivery fees after discounts; it measures order value rather than cash collected.

![Arabic performance dashboard with date filters, sales indicators and a stock summary](../../../screenshots/platforms/admin/dashboard.png)

### Inventory by branch and pack size

Stock alerts show **current** quantities, regardless of the dates selected for sales. Open an alert to see the affected inventory rows, then narrow the list by branch or product variant. If a branch holds 12 cartons and 5 are reserved for orders, only 7 are available. When a delivery arrives, the manager enters the quantity change and reason, previews the new balance, and saves it. The movement history records the change and who made it. Each row has its own low-stock threshold.

![Inventory table with branch and variant filters, on-hand, reserved and available units](../../../screenshots/platforms/admin/inventory.png)

### Products and merchandising

A product groups the pack sizes a customer can buy. Managers edit bilingual names and descriptions, category, image URLs and publication status. Each variant has its own identifier, SKU and price. The editor catches duplicate SKUs and keeps existing variant identifiers stable so an edit does not break references to that pack size. Separate pages control category ordering and the destinations and display order of promotional banners.

![Product management page listing categories, variants and publication status](../../../screenshots/platforms/admin/products.png)

### Branches and pickup

Managers set each branch’s address, contact details and map pin, then configure weekly opening hours and exceptions for specific dates in the branch’s time zone. A branch can be visible to shoppers without offering pickup. In store settings, only visible, pickup-enabled branches can be selected as the default.

![Branch directory showing addresses, coordinates, opening hours and branch status](../../../screenshots/platforms/admin/branches.png)

### Orders and customers

- **Orders:** Search by order number, customer name or phone, and filter by status or date. Open an order to inspect its items, delivery address, fees, discounts, payment status and status history. The detail view offers the next permitted steps, such as moving a confirmed order into preparation. Completing an order consumes its reserved stock; cancellation releases it.
- **Customers:** Search accounts, compare order counts and spending, and open a profile to see saved addresses and order history. Managers can deactivate or reactivate an account.

## Languages and technology

| Technology | Role in the dashboard |
| --- | --- |
| TypeScript, React 19 and TSX | Implement the pages and reusable editors for localized text, product variants and opening hours. |
| HTML, CSS and SVG | Provide the RTL layout, responsive tables and sales chart. The chart also exposes its values as text. |
| React Router and TanStack Query | Protect routes behind staff sign-in, keep inventory filters in the URL, load lists a page at a time using cursors, and refresh affected data after edits. |
| Zod and `@labna/contracts` | Share data types and validation rules between forms and the API, including constraints on stock adjustments. |
| Leaflet and `@labna/maps` | Let a manager choose a branch location on a map rather than transcribe coordinates. |
| Vite and npm workspaces | Run and build the frontend alongside the shared packages. In development, Vite forwards `/api` requests to the Node.js/Express backend, which persists data in MongoDB. |
| Vitest, React Testing Library and jsdom | Exercise staff interactions and failure cases, including invalid prices, expired sessions and stock edits that would consume reserved units. |

## What to review in the code

| Engineering question | Where to look |
| --- | --- |
| How does the dashboard protect a colleague’s edits? | [Inventory form](./src/pages/InventoryPage.tsx) and [query hooks](./src/api/queries.ts): an adjustment sends the version the manager saw and a unique request key. The API can reject a stale edit and recognize a replay of the same request. The UI surfaces conflicts instead of silently resubmitting. |
| What happens if several requests encounter an expired session? | The [API client](./src/api/client.ts) keeps the access token in memory. Concurrent `401` responses share one refresh using an HttpOnly cookie; if recovery fails, the user returns to sign-in. The [client tests](./tests/client.test.ts) exercise both paths. |
| Which business rules are tested at the interface? | The [editor tests](./tests/editors.test.tsx) cover duplicate SKUs, invalid prices and overlapping opening hours. The [inventory tests](./tests/inventory.test.tsx) follow the stock-alert filter and verify that on-hand stock cannot be reduced below reserved units. |

## Run locally

Use Node.js 22.12+ on the 22.x line or Node.js 24+. For the first run, follow the [workspace setup](../../README.md) to install dependencies, start MongoDB, configure `apps/api/.env` and seed a local demo manager. Then run these commands from `labna_web` in separate terminals:

```bash
npm run dev:api
```

```bash
npm run dev:admin
```

Open **<http://localhost:5174>** and sign in with the manager credentials configured for the seed. The default API target is `http://127.0.0.1:3001`. To verify the frontend independently from `labna_web`:

```bash
npm run build -w @labna/contracts
npm run typecheck -w @labna/admin
npm run test -w @labna/admin
npm run build -w @labna/admin
```
