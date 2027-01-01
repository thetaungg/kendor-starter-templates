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

private func clock(_ date: Date) -> String {
    let formatter = DateFormatter()
    formatter.dateFormat = "hh:mm"

    return formatter.string(from: date)
}
