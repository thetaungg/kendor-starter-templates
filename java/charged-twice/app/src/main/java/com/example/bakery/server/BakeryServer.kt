package com.example.bakery.server

import com.example.bakery.Card
import com.example.bakery.Storage
import java.io.IOException
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

// Stands in for the bakery's real server and the line to it. Treat it as someone else's: read it, don't change it.

data class PaymentRequest(val key: String, val amountCents: Int, val card: Card)

data class Order(val number: Int, val key: String, val amountCents: Int)

/** The bank said no. */
class CardDeclined : Exception("The card was declined")

/** The same key came back with another amount or card. */
class KeyReused : Exception("This key belongs to another payment")

interface PaymentApi {
    /** Throws [CardDeclined], [KeyReused], or an [IOException] when no answer came back. */
    suspend fun pay(request: PaymentRequest): Order
}

enum class Connection(val label: String) {
    GOOD("Good"),

    /** Everything gets through to the bakery, but every other answer is lost on the way back. */
    WEAK("Weak"),
    OFFLINE("None"),
}

class BakeryServer(private val storage: Storage) : PaymentApi {
    private val _orders = MutableStateFlow(readOrders())
    private var answers = 0

    /** What the bakery bakes, and what customers' banks were charged for. */
    val orders = _orders.asStateFlow()

    /** How often the bank was asked. */
    var bankRequests = 0
        private set

    val connection = MutableStateFlow(Connection.GOOD)

    override suspend fun pay(request: PaymentRequest): Order {
        if (connection.value == Connection.OFFLINE) {
            delay(500)
            throw IOException("No connection")
        }

        delay(1_000)

        val result = runCatching { charge(request) }

        answers += 1

        if (connection.value == Connection.WEAK && answers % 2 == 1) {
            delay(4_000)
            throw IOException("No answer")
        }

        delay(500)

        return result.getOrThrow()
    }

    fun clear() {
        storage.put(ORDERS, null)
        storage.put(DECLINED, null)
        _orders.value = emptyList()
    }

    private fun charge(request: PaymentRequest): Order {
        val known = _orders.value.find { it.key == request.key }

        if (known != null) {
            if (known.amountCents != request.amountCents) throw KeyReused()

            return known
        }

        val declined = storage.get(DECLINED).orEmpty().split("\n")

        if (request.key in declined) throw CardDeclined()

        bankRequests += 1

        if (request.card == Card.EMPTY) {
            storage.put(DECLINED, (declined + request.key).joinToString("\n"))
            throw CardDeclined()
        }

        val order = Order(1001 + _orders.value.size, request.key, request.amountCents)

        _orders.value += order
        storage.put(ORDERS, _orders.value.joinToString("\n") { "${it.number}|${it.key}|${it.amountCents}" })

        return order
    }

    private fun readOrders(): List<Order> {
        val saved = storage.get(ORDERS) ?: return emptyList()

        return saved.lines().map { line ->
            val (number, key, amountCents) = line.split("|")

            Order(number.toInt(), key, amountCents.toInt())
        }
    }

    private companion object {
        const val ORDERS = "orders"
        const val DECLINED = "declined"
    }
}
