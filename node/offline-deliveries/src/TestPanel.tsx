import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Depot, Signal } from '../server/depot';

const SIGNALS: { value: Signal; label: string }[] = [
    { value: 'good', label: 'Good' },
    { value: 'patchy', label: 'Patchy' },
    { value: 'none', label: 'None' },
];

/** Not part of the app drivers get: it sets the signal and shows what really reached the depot. */
export function TestPanel({ depot, onClear }: { depot: Depot; onClear: () => void }) {
    const [, redraw] = useState(0);

    useEffect(() => depot.watch(() => redraw(count => count + 1)), [depot]);

    const names = depot.texts.map(text => text.stopId).join(', ');

    return (
        <View style={styles.panel}>
            <View style={styles.line}>
                <Text style={styles.label}>Signal</Text>

                {SIGNALS.map(({ value, label }) => (
                    <Pressable
                        key={value}
                        style={[styles.choice, depot.getSignal() === value && styles.chosen]}
                        onPress={() => depot.setSignal(value)}>
                        <Text style={depot.getSignal() === value ? styles.chosenText : styles.text}>
                            {label}
                        </Text>
                    </Pressable>
                ))}
            </View>

            <View style={styles.line}>
                <Text style={[styles.text, styles.texts]}>
                    Texts sent to customers: {depot.texts.length} {names ? `(${names})` : ''}
                </Text>
                <Pressable onPress={() => void depot.clear().then(onClear)}>
                    <Text style={styles.clear}>Clear</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    panel: { backgroundColor: '#eef1f5', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36, gap: 12 },
    line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    label: { fontSize: 14, color: '#111', marginRight: 4 },
    choice: { borderWidth: 1, borderColor: '#8a94a3', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 12 },
    chosen: { backgroundColor: '#111', borderColor: '#111' },
    chosenText: { fontSize: 14, color: '#fff' },
    text: { fontSize: 14, color: '#111' },
    texts: { flex: 1 },
    clear: { fontSize: 14, color: '#1d4f8c', padding: 4 },
});
