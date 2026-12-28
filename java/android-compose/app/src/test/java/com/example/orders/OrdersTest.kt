package com.example.orders

import org.junit.Assert.assertEquals
import org.junit.Test

class OrdersTest {
    @Test
    fun `a blank search keeps every order`() {
        assertEquals(sampleOrders, search(sampleOrders, "  "))
    }

    @Test
    fun `search ignores case`() {
        assertEquals(listOf("Grace Hopper"), search(sampleOrders, "grace").map { it.customer })
    }
}
