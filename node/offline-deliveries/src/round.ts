import type { DepotApi, Stop } from '../server/depot';
import type { Storage } from './storage';

export interface Problem {
    stopId: string;
    message: string;
}

export interface RoundState {
    stops: Stop[];
    /** Deliveries the depot doesn't have yet. */
    waiting: number;
    /** Deliveries the depot won't take. */
    problems: Problem[];
}

interface RoundOptions {
    api: DepotApi;
    storage: Storage;
}

function newId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** The driver's round for today. */
export function createRound({ api, storage }: RoundOptions) {
    let state: RoundState = { stops: [], waiting: 0, problems: [] };
    const listeners = new Set<() => void>();

    function setState(next: RoundState): void {
        state = next;

        for (const listener of [...listeners]) listener();
    }

    async function refresh(): Promise<void> {
        try {
            const stops = await api.getRound();

            setState({ ...state, stops });
            await storage.setItem('round', JSON.stringify(stops));
        } catch {
            const saved = await storage.getItem('round');

            if (saved) setState({ ...state, stops: JSON.parse(saved) as Stop[] });
        }
    }

    async function markDelivered(stopId: string): Promise<void> {
        const deliveredAt = new Date().toISOString();
        const stops: Stop[] = [];

        for (const stop of state.stops) {
            stops.push(stop.id === stopId ? { ...stop, deliveredAt } : stop);
        }

        setState({ ...state, stops });

        try {
            await api.reportDelivery({ id: newId(), stopId, deliveredAt });
        } catch (error) {
            console.warn('Could not report the delivery', error);
        }
    }

    return {
        getState: () => state,

        subscribe(listener: () => void): () => void {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },

        /** Loads the round and keeps it up to date. Returns a function that stops it. */
        start(): () => void {
            void refresh();

            return api.signal.subscribe(on => {
                if (on) void refresh();
            });
        },

        refresh,
        markDelivered,
    };
}

export type Round = ReturnType<typeof createRound>;
