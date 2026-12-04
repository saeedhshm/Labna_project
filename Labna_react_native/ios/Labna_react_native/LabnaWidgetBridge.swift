import Foundation
import WidgetKit

@objc(LabnaWidgetBridge)
final class LabnaWidgetBridge: NSObject {
  private static let imageName = "featured-product.jpg"

  @objc static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc(publishFeaturedProduct:language:)
  func publishFeaturedProduct(
    _ product: NSDictionary,
    language: NSString
  ) {
    let selectedLanguage = AppLanguage(rawValue: language as String) ?? .english

    Task.detached(priority: .utility) {
      let snapshot = await Self.snapshot(from: product)
      let state = WidgetSharedState(
        language: selectedLanguage,
        featuredProduct: snapshot,
        updatedAt: Date()
      )

      do {
        try WidgetSharedDefaultsStore().save(state)
        await MainActor.run {
          WidgetCenter.shared.reloadTimelines(
            ofKind: LabnaWidgetKind.featuredProduct
          )
        }
      } catch {
        // Widget publication must never interrupt catalog rendering.
      }
    }
  }

  private static func snapshot(
    from product: NSDictionary
  ) async -> WidgetProductSnapshot? {
    guard
      let id = product["id"] as? String,
      let nameAR = product["nameAR"] as? String,
      let nameEN = product["nameEN"] as? String,
      let priceMinor = product["priceMinor"] as? NSNumber,
      let currencyCode = product["currencyCode"] as? String
    else {
      return nil
    }

    let imageURL = (product["imageURL"] as? String)
      .flatMap(URL.init(string:))
    var cachedImageName: String?

    if let imageURL,
       let (data, response) = try? await URLSession.shared.data(from: imageURL),
       !data.isEmpty,
       ((response as? HTTPURLResponse)?.statusCode ?? 200) < 400 {
      do {
        try WidgetImageFileCache().store(data, named: imageName)
        cachedImageName = imageName
      } catch {
        cachedImageName = nil
      }
    }

    return WidgetProductSnapshot(
      id: id,
      nameAR: nameAR,
      nameEN: nameEN,
      priceMinor: priceMinor.intValue,
      currencyCode: currencyCode,
      imageURL: imageURL,
      cachedImageName: cachedImageName,
      updatedAt: Date()
    )
  }
}
