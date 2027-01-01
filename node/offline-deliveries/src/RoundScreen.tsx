import { useSyncExternalStore } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Depot, Stop } from '../server/depot';
import type { Round } from './round';
import { TestPanel } from './TestPanel';

export function RoundScreen({ round, depot }: { round: Round; depot: Depot }) {
    const state = useSyncExternalStore(round.subscribe, round.getState);
    const delivered = state.stops.filter(stop => stop.deliveredAt !== null).length;

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Today's round</Text>
            <Text style={styles.count}>
                {delivered} of {state.stops.length} delivered
            </Text>

            <FlatList
                style={styles.list}
                data={state.stops}
                keyExtractor={stop => stop.id}
                refreshing={false}
                onRefresh={() => void round.refresh()}
                renderItem={({ item }) => (
                    <StopRow stop={item} onDelivered={() => void round.markDelivered(item.id)} />
                )}
            />

            <TestPanel depot={depot} onClear={() => void round.refresh()} />
        </View>
    );
}

function StopRow({ stop, onDelivered }: { stop: Stop; onDelivered: () => void }) {
    return (
        <View style={styles.row}>
            <View style={styles.stop}>
                <Text style={styles.name}>{stop.name}</Text>
                <Text style={styles.address}>
                    {stop.address} · {stop.parcels} {stop.parcels === 1 ? 'parcel' : 'parcels'}
                </Text>
            </View>

            {stop.deliveredAt === null ? (
                <Pressable style={styles.button} onPress={onDelivered}>
                    <Text style={styles.buttonText}>Delivered</Text>
                </Pressable>
            ) : (
                <Text style={styles.done}>✓ {new Date(stop.deliveredAt).toTimeString().slice(0, 5)}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    page: { flex: 1, paddingTop: 60, backgroundColor: '#fff' },
    title: { fontSize: 28, color: '#111', paddingHorizontal: 20 },
    count: { fontSize: 16, color: '#555', paddingHorizontal: 20, marginTop: 4, marginBottom: 12 },
    list: { flex: 1 },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        marginHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    stop: { flex: 1 },
    name: { fontSize: 16, color: '#111' },
    address: { fontSize: 14, color: '#555', marginTop: 2 },
    button: { backgroundColor: '#1d4f8c', borderRadius: 6, paddingVertical: 10, paddingHorizontal: 14 },
    buttonText: { color: '#fff', fontSize: 15 },
    done: { fontSize: 15, color: '#1c6b3a' },
});
