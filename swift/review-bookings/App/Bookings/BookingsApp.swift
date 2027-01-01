import SwiftUI

@main
struct BookingsApp: App {
    @State private var server: RestaurantServer
    @State private var list: BookingList

    init() {
        let server = RestaurantServer()

        _server = State(initialValue: server)
        _list = State(initialValue: BookingList(api: server))
    }

    var body: some Scene {
        WindowGroup {
            VStack(spacing: 0) {
                BookingsView(list: list)
                WifiPanel(server: server)
            }
        }
    }
}
