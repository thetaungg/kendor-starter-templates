import Foundation
import Testing

@testable import Model

/// A server that answers when the test says so.
@MainActor
private final class TestServer: BookingsAPI {
    var evening = [
        booking("b1", "Maria Santos", hour: 19),
        booking("b2", "Marius Weber", hour: 19),
        booking("b3", "Omar Haddad", hour: 20),
    ]

    /// Searches that wait until they're taken out of here.
    var heldSearches: Set<String> = []
    var holdSaves = false
    var failSearches = false
    var failSaves = false

    private(set) var searches: [String] = []
    private(set) var saves: [Date?] = []

    func bookings(matching text: String) async throws -> [Booking] {
        searches.append(text)

        let answer = text.isEmpty ? evening : evening.filter { $0.name.lowercased().contains(text.lowercased()) }

        await until { !self.heldSearches.contains(text) }

        if failSearches { throw NoAnswer() }

        return answer
    }

    func setArrived(_ id: Booking.ID, at time: Date?) async throws {
        saves.append(time)

        await until { !self.holdSaves }

        if failSaves { throw NoAnswer() }

        if let index = evening.firstIndex(where: { $0.id == id }) { evening[index].arrivedAt = time }
    }
}

private func booking(_ id: String, _ name: String, hour: Int) -> Booking {
    Booking(id: id, name: name, guests: 2, time: paris(hour, 0))
}

/// That time on 5 January 2027 in Paris, one hour ahead of UTC.
private func paris(_ hour: Int, _ minute: Int) -> Date {
    Date(timeIntervalSince1970: 1_799_103_600 + Double(hour * 3600 + minute * 60))
}

/// Waits for something to happen, and gives up after three seconds.
@MainActor
private func until(_ happened: () -> Bool) async {
    for _ in 0..<600 where !happened() {
        try? await Task.sleep(for: .milliseconds(5))
    }
}

@MainActor
private func openList() async -> (BookingList, TestServer) {
    let server = TestServer()
    let list = BookingList(api: server)

    await list.load()

    return (list, server)
}

@MainActor
@Test func `the evening is loaded`() async {
    let (list, _) = await openList()

    #expect(list.bookings.map(\.name) == ["Maria Santos", "Marius Weber", "Omar Haddad"])
}

@MainActor
@Test func `marking guests as arrived saves the time`() async {
    let (list, server) = await openList()

    await list.markArrived("b1")

    #expect(list.bookings.first?.arrivedAt != nil)
    #expect(server.evening.first?.arrivedAt != nil)
}

@MainActor
@Test func `a slow answer doesn't replace a newer search`() async {
    let (list, server) = await openList()

    server.heldSearches = ["ma"]
    let first = Task { await list.search("ma") }
    await until { server.searches.contains("ma") }

    await list.search("maria")
    server.heldSearches = []
    await first.value

    #expect(list.bookings.map(\.name) == ["Maria Santos"])
}

@MainActor
@Test func `searching doesn't change how many have arrived`() async {
    let (list, _) = await openList()

    await list.markArrived("b1")
    await list.search("omar")

    #expect(list.bookings.map(\.name) == ["Omar Haddad"])
    #expect(list.arrivedCount == 1)
    #expect(list.totalCount == 3)
}

@MainActor
@Test func `a failed search tells the host`() async {
    let (list, server) = await openList()

    server.failSearches = true
    await list.search("omar")

    #expect(list.message != nil)
}

@MainActor
@Test func `a failed save is taken back and tells the host`() async {
    let (list, server) = await openList()

    server.failSaves = true
    await list.markArrived("b1")

    #expect(list.bookings.first?.arrivedAt == nil)
    #expect(list.message != nil)
}

@MainActor
@Test func `a failed save only changes its own booking`() async {
    let (list, server) = await openList()

    await list.markArrived("b2")

    server.holdSaves = true
    server.failSaves = true
    let save = Task { await list.markArrived("b1") }
    await until { server.saves.count == 2 }

    // The list now starts with Marius, who really is here.
    await list.search("marius")
    server.holdSaves = false
    await save.value

    #expect(list.bookings.map(\.name) == ["Marius Weber"])
    #expect(list.bookings.first?.arrivedAt != nil)
}

@MainActor
@Test func `a tap by mistake can be undone`() async {
    let (list, server) = await openList()

    await list.markArrived("b1")
    await list.undoArrived("b1")

    #expect(list.bookings.first?.arrivedAt == nil)
    #expect(server.evening.first?.arrivedAt == nil)
    #expect(list.arrivedCount == 0)
}

@MainActor
@Test func `an undo that couldn't be saved leaves them arrived`() async {
    let (list, server) = await openList()

    await list.markArrived("b1")
    let arrivedAt = list.bookings.first?.arrivedAt

    server.failSaves = true
    await list.undoArrived("b1")

    #expect(server.saves.count == 2)
    #expect(list.bookings.first?.arrivedAt == arrivedAt)
    #expect(list.message != nil)
}

@Test func `times are on a 24-hour clock in the restaurant`() {
    var late = booking("b1", "Maria Santos", hour: 19)
    late.arrivedAt = paris(19, 5)

    #expect(late.timeText == "19:00")
    #expect(late.arrivedText == "19:05")
}
