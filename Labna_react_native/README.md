# Labna | React Native dairy storefront

[اقرأ بالعربية](./README.ar.md)

Labna is a mobile storefront for a dairy retailer. Customers can browse milk, yogurt and cheese, compare pack sizes and prices, find a branch, and place a delivery order in Arabic or English. The Android and iOS apps share their shopping screens and business logic in TypeScript. On iOS, a native home-screen widget also lets customers open a featured product directly.

## A look at the Android app

| Home | Category | Product details | Branches |
| --- | --- | --- | --- |
| <img src="../screenshots/platforms/android-react-native/home.png" alt="Labna storefront home on Android" width="180"> | <img src="../screenshots/platforms/android-react-native/category.png" alt="Browsing a product category" width="180"> | <img src="../screenshots/platforms/android-react-native/product.png" alt="Product details and pack options" width="180"> | <img src="../screenshots/platforms/android-react-native/branches.png" alt="Labna branch directory" width="180"> |

## The customer journey

1. **Discover a product.** Browse by category or search the catalog. Open a product to see its images, available variants and prices, then choose a quantity. Favorites and recently viewed items help customers find products again.
2. **Choose where to shop.** The branch directory shows opening hours and locations. Customers can view a branch on the map, open directions or call it.
3. **Place a delivery order.** A signed-in customer selects a saved address and reviews contact details and quantities. The app validates the cart with the Labna API before submitting a cash-on-delivery order. If stock has changed, the customer gets feedback; the app clears the cart only after the server confirms the order.
4. **Return to the account.** Customers can check order history and status, update their profile, and manage delivery addresses. The app remembers their language choice between visits.

## Languages and technologies

| Technology | Role in this project |
| --- | --- |
| **TypeScript, React 19 and React Native 0.88** | TypeScript describes products, variants, API responses and navigation parameters. React components render native screens; hooks and Context manage state for features such as the catalog, session and cart. |
| **React Navigation** | Bottom tabs connect the main shopping areas; native stacks handle details and checkout. The `labna-rn://` scheme can open specific destinations, including a product or order. |
| **Axios, AsyncStorage and react-native-keychain** | Axios connects to the commerce API. AsyncStorage keeps catalog data and preferences on the device; session credentials are stored separately through the native credential store. |
| **i18next, react-i18next and react-native-localize** | The app starts in the saved language or uses the device language to select Arabic or English. Screens adapt text alignment and layout for Arabic reading direction. |
| **MapLibre React Native** | Renders branch locations and supports choosing coordinates for a delivery address. |
| **Kotlin, Swift, Objective-C and SwiftUI/WidgetKit** | Kotlin hosts React Native on Android. On iOS, an Objective-C export exposes a Swift bridge to React Native; the SwiftUI widget reads featured-product data shared through an App Group. |
| **Metro, Gradle, CocoaPods and Jest** | Metro bundles the shared code, Gradle builds Android, and CocoaPods integrates native iOS dependencies. Jest exercises application behavior, including API retries and deep-link parsing. |

## What to review in the code

| Engineering question | Implementation |
| --- | --- |
| What does a shopper see on a first launch with no connection? | The [catalog provider](./src/features/catalog/CatalogContext.tsx) displays a cached snapshot if available, otherwise bundled JSON. It refreshes products, categories, banners and branches in parallel and follows pagination for each. Browsing can continue if a refresh fails; submitting an order still requires the server. |
| What happens if a session expires mid-request? | The [API client](./src/core/api/apiClient.ts) can refresh an expiring token before sending a request. If a protected request returns `401`, it refreshes and retries once. [Jest tests](./__tests__/apiClient.test.ts) exercise both paths. |
| How does the cart become an order? | The [checkout screen](./src/features/checkout/screens/CheckoutReviewScreen.tsx) checks the address and contact details, blocks repeat taps during submission, revalidates the items with the server, then opens the confirmation screen with the returned order ID. |
| Where does shared code meet native iOS code? | The [widget publisher](./src/features/catalog/widgetPublisher.ts) selects an available featured product and its lowest-priced available variant. The [Swift bridge](./ios/Labna_react_native/LabnaWidgetBridge.swift) shares its localized data and asks WidgetKit to reload the [widget](./ios/LabnaWidget/). |

## Run locally

Use Node.js 22.13+ on the 22.x line and npm. Follow the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) for your target: Android Studio, the Android SDK and a JDK for Android; macOS, Xcode and Ruby/Bundler for iOS. From the repository root:

```sh
cd Labna_react_native
npm ci
npm start
```

Keep Metro running. In another terminal **inside `Labna_react_native/`**, run `npm run android` with an emulator or device connected. For iOS, install the native dependencies and launch the simulator:

```sh
bundle install
(cd ios && bundle exec pod install)
npm run ios
```

**To try checkout:** start the [Labna API](../labna_web/apps/api/README.md) with catalog data and available stock, sign in, and add a delivery address. [API configuration](./src/api/api.ts) uses `http://10.0.2.2:3001/api/v1` for the Android emulator and `http://127.0.0.1:3001/api/v1` for the iOS simulator. A physical device needs a host it can reach. The release URL in this file is a placeholder.

**Verify the mobile code:** from `Labna_react_native/`, run `npm test -- --runInBand` for the [Jest suites](./__tests__/), `npx tsc --noEmit` for type checking, or `npm run lint` for ESLint.
