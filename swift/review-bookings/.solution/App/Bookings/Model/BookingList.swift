import Foundation
import Observation

/// Tonight's bookings, as the host sees them.
@MainActor
@Observable
final class BookingList {
    /// The bookings on the screen: the whole evening, or what the search found.
    var bookings: [Booking] {
        guard let found else { return all }

        return all.filter { found.contains($0.id) }
    }

    /// Something the host should know.
    var message: String? { saveMessage ?? loadMessage }

    private var all: [Booking] = []
    private var found: Set<Booking.ID>?
    private var latestSearch = 0
    private var loadMessage: String?
    // On its own, so the answer to a search can't wipe it before the host has read it.
    private var saveMessage: String?
    private var saving: Set<Booking.ID> = []

    private let api: BookingsAPI

    init(api: BookingsAPI) {
        self.api = api
    }

    // Over the whole evening, also while the list shows a search.
    var arrivedCount: Int { all.filter { $0.arrivedAt != nil }.count }

    var totalCount: Int { all.count }

    func load() async {
        do {
            all = try await api.bookings(matching: "")
            loadMessage = nil
        } catch {
            loadMessage = "The bookings couldn't be loaded."
        }
    }

    /// Searches while the host types. Only the answer to the latest search counts.
    func search(_ text: String) async {
        latestSearch += 1
        let search = latestSearch

        do {
            let answer = try await api.bookings(matching: text)

            guard search == latestSearch else { return }

            addMissing(answer)
            found = text.isEmpty ? nil : Set(answer.map(\.id))
            loadMessage = nil
        } catch {
            guard search == latestSearch else { return }

            loadMessage = "The search didn't work. Check the wifi and try again."
        }
    }

    /// Shows the guests as arrived right away, and takes it back if it couldn't be saved.
    func markArrived(_ id: Booking.ID) async {
        await setArrived(id, at: .now)
    }

    /// For a tap by mistake: the guests haven't arrived after all.
    func undoArrived(_ id: Booking.ID) async {
        await setArrived(id, at: nil)
    }

    private func setArrived(_ id: Booking.ID, at time: Date?) async {
        // One save at a time for a booking, so they can't overtake each other.
        guard !saving.contains(id), let booking = all.first(where: { $0.id == id }) else { return }

        let before = booking.arrivedAt

        saving.insert(id)
        show(id, arrivedAt: time)
        saveMessage = nil

        do {
            try await api.setArrived(id, at: time)
        } catch {
            show(id, arrivedAt: before)
            saveMessage = "\(booking.name) couldn't be saved. Please try again."
        }

        saving.remove(id)
    }

    /// Looks the booking up again each time: the list may have changed while the app was waiting.
    private func show(_ id: Booking.ID, arrivedAt time: Date?) {
        guard let index = all.firstIndex(where: { $0.id == id }) else { return }

        all[index].arrivedAt = time
    }

    /// Bookings the list doesn't know yet, such as when loading the evening failed.
    private func addMissing(_ answer: [Booking]) {
        for booking in answer where !all.contains(where: { $0.id == booking.id }) {
            all.append(booking)
        }

        all.sort { $0.time < $1.time }
    }
}
