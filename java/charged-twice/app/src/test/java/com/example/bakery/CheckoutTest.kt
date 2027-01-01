package com.example.bakery

import com.example.bakery.server.BakeryServer
import com.example.bakery.server.Connection
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancel
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CheckoutTest {
    private val phone = MemoryStorage()
    private val server = BakeryServer(MemoryStorage())

    /** The app as it starts. Cancel its scope to close it. */
    private fun TestScope.openApp(): Pair<Checkout, CoroutineScope> {
        val scope = CoroutineScope(StandardTestDispatcher(testScheduler) + Job())

        return Checkout(server, phone, scope) to scope
    }

    @Test
    fun `a payment on a good connection makes one order`() = runTest {
        val (checkout) = openApp()

        checkout.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
        assertTrue(checkout.state.value.status is Status.Paid)
    }

    @Test
    fun `a lost answer doesn't charge the customer again`() = runTest {
        val (checkout) = openApp()
        server.connection.value = Connection.WEAK

        checkout.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
        assertTrue(checkout.state.value.status is Status.Paid)
    }

    @Test
    fun `two quick taps make one order`() = runTest {
        val (checkout) = openApp()

        checkout.pay()
        checkout.pay()
        advanceTimeBy(700)
        checkout.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
    }

    @Test
    fun `closing the app while paying doesn't charge the customer again`() = runTest {
        val (checkout, scope) = openApp()
        server.connection.value = Connection.WEAK

        checkout.pay()
        advanceTimeBy(2_000)
        assertEquals("The bakery has the order, the phone has no answer", 1, server.orders.value.size)
        scope.cancel()
        advanceUntilIdle()

        val (reopened) = openApp()

        reopened.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
        assertTrue(reopened.state.value.status is Status.Paid)
    }

    @Test
    fun `a declined card is tried once, and another card works after it`() = runTest {
        val (checkout) = openApp()

        checkout.setCard(Card.EMPTY)
        checkout.pay()
        advanceUntilIdle()

        assertEquals("The bank was asked", 1, server.bankRequests)
        assertEquals(0, server.orders.value.size)

        checkout.setCard(Card.WORKING)
        checkout.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
        assertTrue(checkout.state.value.status is Status.Paid)
    }

    @Test
    fun `a customer can pay once the connection is back`() = runTest {
        val (checkout) = openApp()
        server.connection.value = Connection.OFFLINE

        checkout.pay()
        advanceTimeBy(60_000)
        assertEquals(0, server.orders.value.size)

        server.connection.value = Connection.GOOD
        checkout.pay()
        advanceUntilIdle()

        assertEquals(1, server.orders.value.size)
        assertTrue(checkout.state.value.status is Status.Paid)
    }

    @Test
    fun `a customer can order the same again`() = runTest {
        val (checkout) = openApp()

        checkout.pay()
        advanceUntilIdle()
        checkout.startOver()
        checkout.pay()
        advanceUntilIdle()

        assertEquals(2, server.orders.value.size)
    }
}

private class MemoryStorage : Storage {
    private val values = mutableMapOf<String, String>()

    override fun get(name: String): String? = values[name]

    override fun put(name: String, value: String?) {
        if (value == null) values.remove(name) else values[name] = value
    }
}
