package com.example.bakery

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.material3.MaterialTheme
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory

/** Keeps the payment going while the screen is built again, such as when the phone is turned. */
class CheckoutViewModel(app: BakeryApp) : ViewModel() {
    val checkout = Checkout(app.server, PhoneStorage(app, "checkout"), viewModelScope)
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as BakeryApp
        val model: CheckoutViewModel by viewModels {
            viewModelFactory { initializer { CheckoutViewModel(app) } }
        }

        setContent {
            MaterialTheme {
                CheckoutScreen(model.checkout, app.server)
            }
        }
    }
}
