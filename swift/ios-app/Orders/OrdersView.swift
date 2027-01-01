import SwiftUI

struct OrdersView: View {
    let orders: [Order]

    @State private var query = ""

    var body: some View {
        NavigationStack {
            List(searchOrders(orders, query: query)) { order in
                OrderRow(order: order)
            }
            .listStyle(.plain)
            .navigationTitle("Orders")
            .searchable(text: $query, prompt: "Search customers")
        }
    }
}

struct OrderRow: View {
    let order: Order

    var body: some View {
        HStack {
            Text(order.customer)
            Spacer()
            Text(order.total, format: .currency(code: "USD").locale(Locale(identifier: "en_US")))
                .monospacedDigit()
        }
    }
}

#Preview {
    OrdersView(orders: sampleOrders)
}
