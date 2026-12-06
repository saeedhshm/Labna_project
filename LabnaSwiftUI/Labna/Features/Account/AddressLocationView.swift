import CoreLocationUI
import MapKit
import SwiftUI

struct AddressLocationView: View {
    @Binding var draft: AddressFormDraft
    @Environment(\.locale) private var locale
    @State private var position: MapCameraPosition
    @State private var action: Lookup?
    @State private var results: [CLPlacemark] = []
    @State private var suggestingAddress = false
    @State private var message: LocalizedStringKey?

    private enum Lookup: Equatable { case search, reverse, current }

    init(draft: Binding<AddressFormDraft>) {
        _draft = draft
        let pin = draft.wrappedValue.coordinate
        let center = CLLocationCoordinate2D(latitude: pin?.latitude ?? 30.0444, longitude: pin?.longitude ?? 31.2357)
        _position = State(initialValue: .region(Self.region(center, delta: pin == nil ? 0.14 : 0.008)))
    }

    private static func region(_ center: CLLocationCoordinate2D, delta: Double) -> MKCoordinateRegion {
        MKCoordinateRegion(center: center, span: .init(latitudeDelta: delta, longitudeDelta: delta))
    }

    private var query: String {
        [draft.street, draft.area, draft.city].map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }.joined(separator: ", ")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: LabnaSpacing.medium) {
            controls
        }
        .buttonStyle(.borderless)
        .onChange(of: query) { _, _ in action = nil; results = []; message = nil }
        .task(id: action) {
            guard let action else { return }
            await perform(action)
        }
        .task(id: action) {
            guard action == .current else { return }
            try? await Task.sleep(for: .seconds(15))
            guard !Task.isCancelled else { return }
            action = nil
            message = "Location unavailable. Choose a point manually."
        }
    }

    @ViewBuilder private var controls: some View {
        Text("Tap the map to mark the entrance.").font(.caption)
        MapReader { proxy in
            Map(position: $position, interactionModes: [.pan, .zoom]) {
                if let pin = draft.coordinate {
                    Marker("branches.location", coordinate: .init(latitude: pin.latitude, longitude: pin.longitude))
                        .tint(Color.labnaGreen)
                }
            }
            .frame(height: 230)
            .onTapGesture { point in
                if let coordinate = proxy.convert(point, from: .local) { select(coordinate) }
            }
        }
        Button("Find address on map") { action = .search }
            .disabled(query.count < 2 || action != nil)
        if draft.coordinate != nil {
            Button("Suggest address for pin") { action = .reverse }.disabled(action != nil)
        }
        LocationButton(.currentLocation) { action = .current }
            .labelStyle(.titleAndIcon).disabled(action != nil)
        if action != nil { ProgressView() }
        if let message { Text(message).font(.caption) }
        ForEach(Array(results.enumerated()), id: \.offset) { _, place in
            Button([place.name, place.subLocality, place.locality].compactMap { $0 }.joined(separator: ", ")) {
                if suggestingAddress {
                    draft.city = place.locality ?? place.administrativeArea ?? draft.city
                    draft.area = place.subLocality ?? draft.area
                    draft.street = place.thoroughfare ?? draft.street
                    results = []
                } else if let location = place.location { select(location.coordinate) }
            }
        }
    }

    private func select(_ point: CLLocationCoordinate2D) {
        action = nil
        message = nil
        results = []
        draft.coordinate = .init(latitude: point.latitude, longitude: point.longitude)
        position = .region(Self.region(point, delta: 0.008))
    }

    private func perform(_ lookup: Lookup) async {
        results = []
        message = nil
        suggestingAddress = lookup == .reverse
        do {
            let places: [CLPlacemark]
            switch lookup {
            case .search:
                places = try await CLGeocoder().geocodeAddressString(query, in: nil, preferredLocale: locale)
            case .reverse:
                guard let pin = draft.coordinate else { action = nil; return }
                places = try await CLGeocoder().reverseGeocodeLocation(.init(latitude: pin.latitude, longitude: pin.longitude), preferredLocale: locale)
            case .current:
                for try await update in CLLocationUpdate.liveUpdates() {
                    try Task.checkCancellation()
                    if let point = update.location?.coordinate { select(point); return }
                    if CLLocationManager().authorizationStatus == .denied { break }
                }
                places = []
            }
            try Task.checkCancellation()
            results = places
            if places.isEmpty { message = "Location unavailable. Choose a point manually." }
        } catch {
            guard !Task.isCancelled else { return }
            message = "Location unavailable. Choose a point manually."
        }
        action = nil
    }
}
