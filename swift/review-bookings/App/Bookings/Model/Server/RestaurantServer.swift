import Foundation
import Observation

/// Stands in for the real server and the restaurant's wifi. Treat it as someone else's: read it, don't change it.
@MainActor
@Observable
final class RestaurantServer: BookingsAPI {
    enum Wifi: String, CaseIterable {
        case good = "Good"
        /// Short searches are slow, and every other save is lost.
        case weak = "Weak"
    }

    var wifi = Wifi.good

    private(set) var saved: [Booking] = RestaurantServer.tonight
    private var saves = 0

    func bookings(matching text: String) async throws -> [Booking] {
        let slow = wifi == .weak && text.count < 3

        try? await Task.sleep(for: .milliseconds(slow ? 2_500 : 300))

        if text.isEmpty { return saved }

        return saved.filter { booking in
            booking.name.localizedCaseInsensitiveContains(text) || Self.phones[booking.id, default: ""].contains(text)
        }
    }

    func setArrived(_ id: Booking.ID, at time: Date?) async throws {
        saves += 1

        if wifi == .weak {
            try? await Task.sleep(for: .seconds(2))

            if saves % 2 == 1 { throw NoAnswer() }
        }

        guard let index = saved.firstIndex(where: { $0.id == id }) else { return }

        saved[index].arrivedAt = time
    }

    private static func at(_ hour: Int, _ minute: Int) -> Date {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = Restaurant.timeZone

        return calendar.date(bySettingHour: hour, minute: minute, second: 0, of: .now) ?? .now
    }

    private static let tonight = [
        Booking(id: "b1", name: "Amara Cole", guests: 2, time: at(18, 30), arrivedAt: at(18, 27)),
        Booking(id: "b2", name: "Jonas Falk", guests: 4, time: at(18, 45), arrivedAt: at(18, 51)),
        Booking(id: "b3", name: "Maria Santos", guests: 2, time: at(19, 0)),
        Booking(id: "b4", name: "Marius Weber", guests: 6, time: at(19, 0)),
        Booking(id: "b5", name: "Mina Park", guests: 3, time: at(19, 30)),
        Booking(id: "b6", name: "Jo Anders", guests: 2, time: at(19, 45)),
        Booking(id: "b7", name: "Omar Haddad", guests: 5, time: at(20, 15)),
        Booking(id: "b8", name: "Joanna Reid", guests: 2, time: at(21, 0)),
    ]

    private static let phones = [
        "b1": "0612204418", "b2": "0698310275", "b3": "0677140932", "b4": "0650021187",
        "b5": "0611987340", "b6": "0633458120", "b7": "0684526609", "b8": "0620773951",
    ]
}
