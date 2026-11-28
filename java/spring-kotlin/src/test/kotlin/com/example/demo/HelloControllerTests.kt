package com.example.demo

import kotlin.test.Test
import kotlin.test.assertEquals

class HelloControllerTests {
    private val controller = HelloController()

    @Test
    fun `greets by name`() {
        assertEquals("Hello, Ada!", controller.hello("Ada").message)
    }

    @Test
    fun `greets the world without a name`() {
        assertEquals("Hello, world!", controller.hello("world").message)
    }
}
