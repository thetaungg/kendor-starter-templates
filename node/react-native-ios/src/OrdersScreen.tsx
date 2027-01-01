import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { type Order, searchOrders } from './orders';

export function OrdersScreen({ orders }: { orders: Order[] }) {
    const [query, setQuery] = useState('');

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Orders</Text>

            <TextInput
                style={styles.input}
                placeholder="Search customers"
                placeholderTextColor="#767676"
                value={query}
                onChangeText={setQuery}
            />

            <FlatList
                data={searchOrders(orders, query)}
                keyExtractor={order => String(order.id)}
                renderItem={({ item }) => <OrderRow order={item} />}
            />
        </View>
    );
}

function OrderRow({ order }: { order: Order }) {
    return (
        <View style={styles.row}>
            <Text style={styles.customer}>{order.customer}</Text>
            <Text style={styles.total}>${order.total.toFixed(2)}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    page: { flex: 1, paddingTop: 60, paddingHorizontal: 20, backgroundColor: '#fff' },
    title: { fontSize: 28, color: '#111', marginBottom: 16 },
    input: { borderWidth: 1, borderColor: '#999', borderRadius: 4, padding: 12, color: '#111' },
    row: {
        flexDirection: 'row',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    customer: { flex: 1, fontSize: 16, color: '#111' },
    total: { fontSize: 16, color: '#111' },
});
