package com.example.orders

data class Order(val id: Int, val customer: String, val total: Double)

val sampleOrders = listOf(
    Order(1, "Ada Lovelace", 42.50),
    Order(2, "Grace Hopper", 18.00),
    Order(3, "Alan Turing", 73.20),
    Order(4, "Katherine Johnson", 9.90),
    Order(5, "Linus Torvalds", 120.00),
    Order(6, "Margaret Hamilton", 64.75),
)

/** Orders whose customer matches the search, in the order given. A blank search keeps them all. */
fun search(orders: List<Order>, query: String): List<Order> {
    val text = query.trim()

    return orders.filter { it.customer.contains(text, ignoreCase = true) }
}
