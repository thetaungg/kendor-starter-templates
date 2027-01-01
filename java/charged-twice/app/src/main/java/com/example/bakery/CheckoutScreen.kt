package com.example.bakery

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.bakery.server.BakeryServer
import com.example.bakery.server.Connection
import java.util.Locale

@Composable
fun CheckoutScreen(checkout: Checkout, server: BakeryServer) {
    val state by checkout.state.collectAsState()

    Scaffold { insets ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(insets)
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text("Corner Bakery", style = MaterialTheme.typography.headlineMedium)

            Buns(state.buns, onChange = checkout::setBuns)
            Cards(state.card, onChange = checkout::setCard)

            Button(onClick = checkout::pay, modifier = Modifier.fillMaxWidth()) {
                Text("Pay ${money(state.totalCents)}")
            }

            StatusLine(state.status, onStartOver = checkout::startOver)

            HorizontalDivider()
            BehindTheCounter(server)
        }
    }
}

@Composable
private fun Buns(buns: Int, onChange: (Int) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text("Cinnamon buns, ${money(BUN_CENTS)} each", Modifier.weight(1f))
        OutlinedButton(onClick = { onChange(buns - 1) }, enabled = buns > 1) { Text("−") }
        Text("$buns", Modifier.padding(horizontal = 12.dp))
        OutlinedButton(onClick = { onChange(buns + 1) }, enabled = buns < 12) { Text("+") }
    }
}

@Composable
private fun Cards(selected: Card, onChange: (Card) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        for (card in Card.entries) {
            FilterChip(
                selected = card == selected,
                onClick = { onChange(card) },
                label = { Text(card.label) },
            )
        }
    }
}

@Composable
private fun StatusLine(status: Status, onStartOver: () -> Unit) {
    when (status) {
        Status.Ready -> Text("Ready when you are.")
        Status.Paying -> Text("Paying…")
        is Status.Failed -> Text(status.message, color = MaterialTheme.colorScheme.error)
        is Status.Paid ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Thank you! Order ${status.order.number}", Modifier.weight(1f))
                TextButton(onClick = onStartOver) { Text("Order more") }
            }
    }
}

/** Not part of the app customers get: it sets the connection and shows what really reached the bakery. */
@Composable
private fun BehindTheCounter(server: BakeryServer) {
    val connection by server.connection.collectAsState()
    val orders by server.orders.collectAsState()

    Text("Behind the counter", style = MaterialTheme.typography.titleMedium)

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        Text("Connection")

        for (option in Connection.entries) {
            FilterChip(
                selected = option == connection,
                onClick = { server.connection.value = option },
                label = { Text(option.label) },
            )
        }
    }

    Row(verticalAlignment = Alignment.CenterVertically) {
        Text("Orders charged: ${orders.size}", Modifier.weight(1f))
        TextButton(onClick = server::clear) { Text("Clear") }
    }

    for (order in orders) {
        Text("${order.number}   ${money(order.amountCents)}   key ${order.key.take(8)}")
    }
}

private fun money(cents: Int): String = String.format(Locale.US, "€%.2f", cents / 100.0)
