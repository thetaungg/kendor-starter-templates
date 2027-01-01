import SwiftUI

@main
struct OrdersApp: App {
    var body: some Scene {
        WindowGroup {
            OrdersView(orders: sampleOrders)
                .environment(\.locale, Locale(identifier: "en_US"))
        }
    }
}
