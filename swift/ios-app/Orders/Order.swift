import Foundation

struct Order: Identifiable {
    let id: Int
    let customer: String
    let total: Double
}

let sampleOrders = [
    Order(id: 1, customer: "Ada Lovelace", total: 42.5),
    Order(id: 2, customer: "Grace Hopper", total: 18),
    Order(id: 3, customer: "Alan Turing", total: 73.2),
    Order(id: 4, customer: "Katherine Johnson", total: 9.9),
    Order(id: 5, customer: "Linus Torvalds", total: 120),
    Order(id: 6, customer: "Margaret Hamilton", total: 64.75),
]

/// Orders whose customer matches the search, in the order given. A blank search keeps them all.
func searchOrders(_ orders: [Order], query: String) -> [Order] {
    let text = query.trimmingCharacters(in: .whitespaces)

    if text.isEmpty { return orders }

    return orders.filter { $0.customer.localizedCaseInsensitiveContains(text) }
}
