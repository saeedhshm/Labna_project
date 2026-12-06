# LabnaSwiftUI · Native iOS dairy storefront

[اقرأ بالعربية](./README.ar.md)

LabnaSwiftUI is the **Swift and SwiftUI app for iOS 17+** in the Labna commerce project. A shopper can compare pack sizes, keep a cart between visits, find a branch and place a delivery order in Arabic or English. The catalog is available on first launch even without the API. When the shopper checks out, the app asks the shared Labna API to confirm current prices and stock before it creates the order.

## Screenshots

| Home | Category | Product details |
| --- | --- | --- |
| <img src="../screenshots/platforms/ios-swiftui/home.png" alt="Labna home screen on iOS" width="220"> | <img src="../screenshots/platforms/ios-swiftui/category.png" alt="Browsing products in a category on iOS" width="220"> | <img src="../screenshots/platforms/ios-swiftui/product.png" alt="Product details and pack selection on iOS" width="220"> |

| Branch list | Branch map |
| --- | --- |
| <img src="../screenshots/platforms/ios-swiftui/branches.png" alt="Labna branch directory on iOS" width="220"> | <img src="../screenshots/platforms/ios-swiftui/branch-map.png" alt="A branch location on the iOS map" width="220"> |

## The shopping experience

- **Discover a product.** From Home, open a featured product or browse a category. Search in the selected language, filter by category and sort by name or price. Product details show images, ingredients, storage instructions and available pack sizes.
- **Build a cart.** Quick Add lets the shopper choose a pack and quantity without leaving the catalog. Adding the same pack again increases its quantity; different sizes stay on separate lines. The cart, favorites and recently viewed products survive relaunches.
- **Arrange delivery.** A signed-in customer can edit contact details, save addresses and mark an entrance on the map. At checkout they select an address and can enter a coupon. The API creates the order and returns its reference and totals. The iOS storefront offers cash on delivery; simulated card payments are available for API testing only.
- **Follow an order or visit a branch.** Order history shows the signed-in customer’s orders and their latest status on refresh. A pending order can be cancelled. The branch directory shows addresses and opening hours, with directions in Apple Maps.

## Languages and technologies

| Technology | What it does here |
| --- | --- |
| Swift, SwiftUI and Observation | Swift implements the app and widget. SwiftUI screens observe `@Observable` stores for changes such as cart quantities and checkout state. Each tab has its own `NavigationStack`. |
| Swift concurrency, `URLSession` and `Codable` | Asynchronous services fetch catalog pages, authenticate customers and submit orders. Typed Swift models encode requests and decode JSON responses. |
| SwiftData, `UserDefaults` and Keychain | SwiftData stores the catalog cache and shopping lists; `UserDefaults` retains the language preference. Keychain stores the customer session separately. |
| Nuke / NukeUI | Loads and caches product images. Swift Package Manager resolves Nuke 12.8.0. |
| MapKit and Core Location | Display branches, open directions and help shoppers select delivery coordinates. |
| WidgetKit and App Groups | The app shares a featured-product snapshot and cached image with the Home Screen widget. Tapping the widget opens the product through a `labna://` link. |
| String Catalogs and accessibility APIs | Switching between Arabic and English changes text and layout direction (RTL/LTR). Screens also use Dynamic Type, VoiceOver labels and Reduce Motion settings. |

## What to review in the code

| Engineering question | Implementation |
| --- | --- |
| How can someone browse on their first offline launch? | [`CatalogSyncService`](./Labna/Core/Stores/CatalogSyncService.swift) first reads SwiftData, or seeds it from [bundled JSON](./Labna/Resources/Data/) if empty. A remote refresh replaces that snapshot only after the complete catalog passes validation. |
| What if a price changes or a shopper taps **Place order** twice? | [`CheckoutStore`](./Labna/Features/Checkout/CheckoutStore.swift) revalidates the cart with the server immediately before submission. Concurrent taps share the in-flight task. A failed attempt leaves the cart intact; a confirmed order clears it. |
| How are screens kept independent of the API? | [`AppContainer`](./Labna/App/AppContainer.swift) supplies repositories, stores, persistence and routing to the [feature screens](./Labna/Features/). Previews and tests can substitute a repository or an in-memory store. |
| What is shared between the app and its extension? | [`LabnaShared`](./LabnaShared/) holds product snapshot types, localization, price formatting and deep-link handling. The [widget extension](./LabnaWidget/) renders the shared data without fetching the entire catalog. |

## Run and test

1. On macOS, open [`Labna.xcodeproj`](./Labna.xcodeproj/) in Xcode (the project was created with 26.1.1). Allow Swift Package Manager to resolve dependencies.
2. Select the **Labna** scheme and an iPhone simulator running **iOS 17 or later**, then press **⌘R**. Browse a category and add a pack to the cart; this works with bundled or cached catalog data. Remote images need a network connection on first load.
3. To try sign-in, address management and checkout, follow the [backend setup guide](../labna_web/README.md) and start the API with a seeded local database and available stock. The simulator defaults to `http://127.0.0.1:3001/api/v1`. For a physical device, set `LABNA_API_BASE_URL` in the scheme to a reachable HTTPS API; the device default is a placeholder. If using a custom authentication origin, set `LABNA_API_ORIGIN` to a value allowed by the backend’s `WEB_ORIGINS`.
4. Press **⌘U** to run the test targets. [Swift Testing suites](./LabnaTests/) cover cache recovery, cart validation, checkout and widget links; the live-backend suites exercise integration with the local API. [XCTest UI tests](./LabnaUITests/) drive the app through shopping, language changes and deep-link navigation.
