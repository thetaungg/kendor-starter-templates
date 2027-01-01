import { type Delivery, type DepotApi, Refused, type Stop } from '../server/depot';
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

/** What must survive the app being closed. Saved in one piece, so its parts can't disagree. */
interface Saved {
    /** The stops as the depot last told us. */
    stops: Stop[];
    queue: Delivery[];
    problems: Problem[];
}

// Not `round`: phones still have the old app's stops under that name, in another shape.
const STORAGE_KEY = 'round-v2';
const RETRY_MS = 5_000;

function newId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** The depot's stops with the driver's own marks on top. */
function visibleState(saved: Saved): RoundState {
    const stops: Stop[] = [];

    for (const stop of saved.stops) {
        const marked = saved.queue.find(delivery => delivery.stopId === stop.id);

        stops.push(marked ? { ...stop, deliveredAt: marked.deliveredAt } : stop);
    }

    return { stops, waiting: saved.queue.length, problems: saved.problems };
}

/**
 * The driver's round for today. A delivery is saved on the phone first and sent from there, one at a time, until the
 * depot has answered.
 */
export function createRound({ api, storage }: RoundOptions) {
    let saved: Saved = { stops: [], queue: [], problems: [] };
    let state = visibleState(saved);
    let loaded: Promise<void> | null = null;
    let sending = false;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    /** Goes up with every answered delivery: a round asked for before that is out of date. */
    let answered = 0;
    const listeners = new Set<() => void>();

    async function update(change: Partial<Saved>): Promise<void> {
        saved = { ...saved, ...change };
        state = visibleState(saved);

        for (const listener of [...listeners]) listener();

        await storage.setItem(STORAGE_KEY, JSON.stringify(saved));
    }

    function load(): Promise<void> {
        loaded ??= storage.getItem(STORAGE_KEY).then(text => {
            if (!text) return;

            saved = JSON.parse(text) as Saved;
            state = visibleState(saved);

            for (const listener of [...listeners]) listener();
        });

        return loaded;
    }

    async function refresh(): Promise<void> {
        await load();

        const answeredBefore = answered;

        try {
            const stops = await api.getRound();

            if (answered === answeredBefore) await update({ stops });
        } catch {
            // No signal: what the phone has saved stays on the screen.
        }
    }

    async function settle(delivery: Delivery, problem: Problem | null): Promise<void> {
        const queue = saved.queue.filter(waiting => waiting.id !== delivery.id);

        answered += 1;

        if (problem) {
            await update({ queue, problems: [...saved.problems, problem] });
            return;
        }

        const stops: Stop[] = [];

        for (const stop of saved.stops) {
            const isThis = stop.id === delivery.stopId;

            stops.push(isThis ? { ...stop, deliveredAt: delivery.deliveredAt } : stop);
        }

        await update({ queue, stops });
    }

    async function send(): Promise<void> {
        await load();

        if (sending) return;

        sending = true;
        clearTimeout(retry);

        try {
            while (saved.queue.length > 0 && !stopped && api.signal.isOn()) {
                const delivery = saved.queue[0];

                try {
                    await api.reportDelivery(delivery);
                    await settle(delivery, null);
                } catch (error) {
                    if (!(error instanceof Refused)) throw error;

                    await settle(delivery, { stopId: delivery.stopId, message: error.message });
                }
            }
        } catch {
            // No answer: the same delivery goes again, with the same id, so the depot can tell.
            if (!stopped) retry = setTimeout(() => void send(), RETRY_MS);
        } finally {
            sending = false;
        }
    }

    async function markDelivered(stopId: string): Promise<void> {
        const deliveredAt = new Date().toISOString();

        await load();

        const stop = state.stops.find(option => option.id === stopId);

        // A second tap, before the screen has changed.
        if (!stop || stop.deliveredAt !== null) return;

        await update({
            queue: [...saved.queue, { id: newId(), stopId, deliveredAt }],
            problems: saved.problems.filter(problem => problem.stopId !== stopId),
        });
        await send();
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
            stopped = false;
            void send();
            void refresh();

            const unsubscribe = api.signal.subscribe(on => {
                if (!on) return;

                void send();
                void refresh();
            });

            return () => {
                stopped = true;
                clearTimeout(retry);
                unsubscribe();
            };
        },

        refresh,
        markDelivered,
    };
}

export type Round = ReturnType<typeof createRound>;
