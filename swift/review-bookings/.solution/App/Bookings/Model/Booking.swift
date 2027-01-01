import Foundation

struct Booking: Identifiable, Equatable, Sendable {
    let id: String
    let name: String
    let guests: Int
    let time: Date
    var arrivedAt: Date?
}

extension Booking {
    var timeText: String { clock(time) }

    var arrivedText: String? { arrivedAt.map(clock) }
}

/// On a 24-hour clock in the restaurant, wherever the phone thinks it is.
private func clock(_ date: Date) -> String {
    let formatter = DateFormatter()
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.timeZone = Restaurant.timeZone
    formatter.dateFormat = "HH:mm"

    return formatter.string(from: date)
}
