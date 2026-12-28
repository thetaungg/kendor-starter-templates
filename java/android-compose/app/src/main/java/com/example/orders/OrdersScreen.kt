package com.example.orders

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import java.util.Locale

@Composable
fun OrdersScreen(orders: List<Order>) {
    var query by rememberSaveable { mutableStateOf("") }

    Scaffold { insets ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(insets)
                .consumeWindowInsets(insets)
                .imePadding()
                .padding(horizontal = 20.dp),
        ) {
            Text(
                "Orders",
                Modifier.padding(vertical = 16.dp),
                style = MaterialTheme.typography.headlineMedium,
            )

            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Search customers") },
                singleLine = true,
            )

            LazyColumn {
                items(search(orders, query), key = { it.id }) { order ->
                    OrderRow(order)
                    HorizontalDivider()
                }
            }
        }
    }
}

@Composable
private fun OrderRow(order: Order) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp),
    ) {
        Text(order.customer, Modifier.weight(1f))
        Text(String.format(Locale.US, "$%.2f", order.total))
    }
}
