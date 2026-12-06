# Labna · Dairy store

[اقرأ بالعربية](./README.ar.md)

Labna is an Arabic–English dairy store for web and mobile. A shopper can choose a pack size, mark a delivery entrance on a map, and follow an order from review to completion. Staff update that same order in the admin dashboard. All four apps use one API for prices, branch stock and order status.

## Applications and backend

| Guide | What it covers |
| --- | --- |
| [Web storefront](./labna_web/apps/storefront/README.md) | The React shopping site. Customers can search the catalog, compare pack sizes, check out as a guest or from an account, and track delivery. |
| [Admin dashboard](./labna_web/apps/admin/README.md) | The React workspace for store staff. Managers compare sales across periods, investigate stock alerts, edit branch locations and move orders through fulfilment. |
| [React Native app · Android and iOS](./Labna_react_native/README.md) | A mobile storefront with shared TypeScript screens for browsing, saved addresses and checkout. MapLibre displays branch locations and delivery pins. |
| [SwiftUI app · iOS](./LabnaSwiftUI/README.md) | A separate native iOS app built with Swift and SwiftUI. Its bundled catalog is available offline, MapKit shows branch locations, and checkout confirms stock with the API. |
| [Commerce API](./labna_web/apps/api/README.md) | The Node.js, Express and MongoDB backend. It calculates order totals, reserves stock per branch and pack size, manages customer and staff sessions, and supplies the dashboard metrics. |

## Screenshots

### Storefront · From browsing to delivery

| Home and featured products | Searchable catalog |
| --- | --- |
| ![Storefront home with a featured offer and dairy categories](./screenshots/storefront_1.png) | ![Product cards with pack prices and catalog filters](./screenshots/storefront_2.png) |
| **Branch locations and hours** | **Cart and available stock** |
| ![Cairo and Alexandria branch maps with opening hours](./screenshots/storefront_3.png) | ![Cart showing the selected cheese pack, quantity and subtotal](./screenshots/storefront_4.png) |

**Checkout:** the shopper enters a delivery address and can mark the entrance on the map.

![Checkout form with a delivery pin and order summary](./screenshots/storefront_5.png)

| Order under review | The same order after completion |
| --- | --- |
| ![Tracking timeline with only the review stage reached](./screenshots/storefront_6.png) | ![Completed order with timestamps for each fulfilment stage](./screenshots/storefront_7.png) |

### Admin · Running the store

| Sales and stock alerts | Products and pack prices |
| --- | --- |
| ![Dashboard with revenue, order status and branch performance](./screenshots/admin_1.png) | ![Product management table with variants, prices and publication status](./screenshots/admin_2.png) |
| **Branch editor** | **Inventory by branch** |
| ![Editing a branch location on the map and setting opening hours](./screenshots/admin_3.png) | ![Inventory rows showing on-hand, reserved and available units](./screenshots/admin_4.png) |
