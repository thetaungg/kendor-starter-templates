package com.example.bakery

import com.example.bakery.server.CardDeclined
import com.example.bakery.server.Order
import com.example.bakery.server.PaymentApi
import com.example.bakery.server.PaymentRequest
import java.io.IOException
import java.util.UUID
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

const val BUN_CENTS = 350

private const val MAX_TRIES = 3
private const val BUNS = "buns"
private const val PENDING = "pending"

enum class Card(val label: String) {
    WORKING("Visa ending 4242"),
    EMPTY("Visa ending 0002"),
}

sealed interface Status {
    data object Ready : Status

    data object Paying : Status

    data class Paid(val order: Order) : Status

    data object Declined : Status

    /** No answer came back, so the customer may have been charged or not. */
    data object Unconfirmed : Status
}

data class CheckoutState(
    val buns: Int = 1,
    val card: Card = Card.WORKING,
    val status: Status = Status.Ready,
) {
    val totalCents: Int get() = buns * BUN_CENTS

    /** Once a payment is out, changing it would make it a different one. */
    val canEdit: Boolean get() = status == Status.Ready || status == Status.Declined
}

/** One customer buying buns. A payment is saved before it's sent, and forgotten only once its answer is known. */
class Checkout(
    private val api: PaymentApi,
    private val storage: Storage,
    private val scope: CoroutineScope,
) {
    private val _state = MutableStateFlow(CheckoutState(buns = storage.get(BUNS)?.toInt() ?: 1))

    val state = _state.asStateFlow()

    init {
        val unfinished = pendingPayment()

        if (unfinished != null) {
            _state.update { it.copy(buns = unfinished.amountCents / BUN_CENTS, card = unfinished.card) }
            send(unfinished)
        }
    }

    fun setBuns(buns: Int) {
        if (!_state.value.canEdit) return

        storage.put(BUNS, buns.toString())
        _state.update { it.copy(buns = buns) }
    }

    fun setCard(card: Card) {
        if (!_state.value.canEdit) return

        _state.update { it.copy(card = card) }
    }

    /** Also asks again about a payment that got no answer: it keeps its key, so it can't charge twice. */
    fun pay() {
        val status = _state.value.status

        if (status == Status.Paying || status is Status.Paid) return

        send(pendingPayment() ?: newPayment())
    }

    /** The customer wants to buy more. */
    fun startOver() {
        if (_state.value.status !is Status.Paid) return

        _state.update { it.copy(status = Status.Ready) }
    }

    private fun send(request: PaymentRequest) {
        // Set before the coroutine starts, so a second tap already finds it.
        _state.update { it.copy(status = Status.Paying) }

        scope.launch {
            val status = ask(request)

            if (status != Status.Unconfirmed) storage.put(PENDING, null)

            _state.update { it.copy(status = status) }
        }
    }

    private suspend fun ask(request: PaymentRequest): Status {
        for (attempt in 1..MAX_TRIES) {
            try {
                return Status.Paid(api.pay(request))
            } catch (_: CardDeclined) {
                return Status.Declined
            } catch (_: IOException) {
                if (attempt < MAX_TRIES) delay(1_000L * attempt)
            }
        }

        return Status.Unconfirmed
    }

    private fun newPayment(): PaymentRequest {
        val current = _state.value
        val request = PaymentRequest(UUID.randomUUID().toString(), current.totalCents, current.card)

        storage.put(PENDING, "${request.key}|${request.amountCents}|${request.card.name}")

        return request
    }

    private fun pendingPayment(): PaymentRequest? {
        val saved = storage.get(PENDING) ?: return null
        val (key, amountCents, card) = saved.split("|")

        return PaymentRequest(key, amountCents.toInt(), Card.valueOf(card))
    }
}
