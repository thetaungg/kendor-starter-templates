package com.example.bakery

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val server = (application as BakeryApp).server

        setContent {
            MaterialTheme {
                val scope = rememberCoroutineScope()
                val checkout = remember { Checkout(server, PhoneStorage(this, "checkout"), scope) }

                CheckoutScreen(checkout, server)
            }
        }
    }
}
