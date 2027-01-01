import { useSyncExternalStore } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Depot, Stop } from '../server/depot';
import type { Problem, Round } from './round';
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

            {state.waiting > 0 ? (
                <Text style={styles.waiting} accessibilityLiveRegion="polite">
                    {state.waiting} saved on this phone. Sent by itself when there's signal.
                </Text>
            ) : null}

            <FlatList
                style={styles.list}
                data={state.stops}
                keyExtractor={stop => stop.id}
                refreshing={false}
                onRefresh={() => void round.refresh()}
                renderItem={({ item }) => (
                    <StopRow
                        stop={item}
                        problem={state.problems.find(problem => problem.stopId === item.id)}
                        onDelivered={() => void round.markDelivered(item.id)}
                    />
                )}
            />

            <TestPanel depot={depot} onClear={() => void round.refresh()} />
        </View>
    );
}

interface StopRowProps {
    stop: Stop;
    problem?: Problem;
    onDelivered: () => void;
}

function StopRow({ stop, problem, onDelivered }: StopRowProps) {
    return (
        <View style={styles.row}>
            <View style={styles.stop}>
                <Text style={styles.name}>{stop.name}</Text>
                <Text style={styles.address}>
                    {stop.address} · {stop.parcels} {stop.parcels === 1 ? 'parcel' : 'parcels'}
                </Text>
                {problem ? <Text style={styles.problem}>Bring it back. {problem.message}.</Text> : null}
            </View>

            {stop.deliveredAt === null ? (
                <Pressable
                    style={styles.button}
                    accessibilityRole="button"
                    accessibilityLabel={`${stop.name} delivered`}
                    onPress={onDelivered}>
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
    waiting: { fontSize: 15, color: '#7a4b00', paddingHorizontal: 20, marginBottom: 8 },
    problem: { fontSize: 14, color: '#a3231b', marginTop: 4 },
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
