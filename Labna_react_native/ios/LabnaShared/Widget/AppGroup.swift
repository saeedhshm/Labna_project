import Foundation

/// The App Group shared by the app and its widget extension.
///
/// The React Native app and its widget use a separate container from the SwiftUI app.
enum AppGroup {
    nonisolated static let identifier = "group.com.saeed.Labna.rn"

    /// Container directory for shared files, or `nil` when the group is not
    /// available (for example an unsigned build or a unit test host).
    nonisolated static var containerURL: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: identifier)
    }
}
