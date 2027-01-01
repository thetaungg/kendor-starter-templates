package com.example.bakery

import com.example.bakery.server.Order
import com.example.bakery.server.PaymentApi
import com.example.bakery.server.PaymentRequest
import java.util.UUID
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

const val BUN_CENTS = 350

private const val MAX_TRIES = 3

enum class Card(val label: String) {
    WORKING("Visa ending 4242"),
    EMPTY("Visa ending 0002"),
}

sealed interface Status {
    data object Ready : Status

    data object Paying : Status

    data class Paid(val order: Order) : Status

    data class Failed(val message: String) : Status
}

data class CheckoutState(
    val buns: Int = 1,
    val card: Card = Card.WORKING,
    val status: Status = Status.Ready,
) {
    val totalCents: Int get() = buns * BUN_CENTS
}

/** One customer buying buns. */
class Checkout(
    private val api: PaymentApi,
    private val storage: Storage,
    private val scope: CoroutineScope,
) {
    private val _state = MutableStateFlow(CheckoutState(buns = storage.get("buns")?.toInt() ?: 1))

    val state = _state.asStateFlow()

    fun setBuns(buns: Int) {
        storage.put("buns", buns.toString())
        _state.update { it.copy(buns = buns) }
    }

    fun setCard(card: Card) {
        _state.update { it.copy(card = card) }
    }

    fun pay() {
        scope.launch {
            _state.update { it.copy(status = Status.Paying) }

            var tries = 0

            while (true) {
                try {
                    val request = PaymentRequest(
                        key = UUID.randomUUID().toString(),
                        amountCents = _state.value.totalCents,
                        card = _state.value.card,
                    )
                    val order = api.pay(request)

                    _state.update { it.copy(status = Status.Paid(order)) }
                    return@launch
                } catch (error: Exception) {
                    tries += 1

                    if (tries == MAX_TRIES) {
                        _state.update { it.copy(status = Status.Failed("Payment failed. Please try again.")) }
                        return@launch
                    }
                }
            }
        }
    }

    /** The customer wants to buy more. */
    fun startOver() {
        _state.update { it.copy(status = Status.Ready) }
    }
}
