import Foundation
import Observation

/// Tonight's bookings, as the host sees them.
@MainActor
@Observable
final class BookingList {
    private(set) var bookings: [Booking] = []

    /// Something the host should know.
    private(set) var message: String?

    private let api: BookingsAPI

    init(api: BookingsAPI) {
        self.api = api
    }

    var arrivedCount: Int { bookings.filter { $0.arrivedAt != nil }.count }

    var totalCount: Int { bookings.count }

    func load() async {
        do {
            bookings = try await api.bookings(matching: "")
            message = nil
        } catch {
            message = "The bookings couldn't be loaded."
        }
    }

    /// Searches while the host types.
    func search(_ text: String) async {
        if let found = try? await api.bookings(matching: text) {
            bookings = found
        }
    }

    /// Shows the guests as arrived right away, and takes it back if it couldn't be saved.
    func markArrived(_ id: Booking.ID) async {
        guard let index = bookings.firstIndex(where: { $0.id == id }) else { return }

        let now = Date.now
        bookings[index].arrivedAt = now

        do {
            try await api.setArrived(id, at: now)
        } catch {
            bookings[index].arrivedAt = nil
        }
    }

    /// For a tap by mistake: the guests haven't arrived after all.
    func undoArrived(_ id: Booking.ID) async {
        // TODO: Priya is on holiday, this one is yours.
    }
}
