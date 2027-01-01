import Foundation

/// The restaurant's server. Every call can fail, and answers can come back in another order than they were asked.
@MainActor
protocol BookingsAPI {
    /// Tonight's bookings, earliest first. The server also looks in phone numbers, which the app never gets.
    /// An empty text finds them all.
    func bookings(matching text: String) async throws -> [Booking]

    /// Saves when the guests arrived; nil means they haven't.
    func setArrived(_ id: Booking.ID, at time: Date?) async throws
}

struct NoAnswer: Error {}
