import type { Storage } from '../src/storage';

// Stands in for the depot's real server and the driver's signal. Treat it as someone else's: read it, don't change it.

export interface Stop {
    id: string;
    name: string;
    address: string;
    parcels: number;
    /** When the driver handed it over; null while it's still to do. */
    deliveredAt: string | null;
}

export interface Delivery {
    /** Made by the app, different for every delivery. */
    id: string;
    stopId: string;
    deliveredAt: string;
}

/** No answer came back. The delivery may have arrived, or not. */
export class NoSignal extends Error {}

/** The depot answered, and won't take this delivery. */
export class Refused extends Error {}

export interface DepotApi {
    /** Throws `NoSignal`. */
    getRound(): Promise<Stop[]>;

    /** Throws `NoSignal` or `Refused`. */
    reportDelivery(delivery: Delivery): Promise<void>;

    signal: {
        isOn(): boolean;
        /** Calls back when the signal goes or comes back. Returns a function that stops it. */
        subscribe(listener: (on: boolean) => void): () => void;
    };
}

/** Patchy: everything gets through to the depot, but every other answer is lost on the way back. */
export type Signal = 'good' | 'patchy' | 'none';

const ROUND: Stop[] = [
    { id: 's1', name: 'Mara Quill', address: '4 Ferry Lane', parcels: 1, deliveredAt: null },
    { id: 's2', name: 'Otto Brandt', address: '19 Ferry Lane', parcels: 2, deliveredAt: null },
    { id: 's3', name: 'The Copper Kettle', address: '2 Market Square', parcels: 5, deliveredAt: null },
    { id: 's4', name: 'Ines Moreau', address: '31 Hill Road', parcels: 1, deliveredAt: null },
    { id: 's5', name: 'Theo Lund', address: '33 Hill Road', parcels: 1, deliveredAt: null },
    { id: 's6', name: 'Priya Nair', address: '8 Mill Close', parcels: 3, deliveredAt: null },
];

/** The office took this parcel off the round after the driver left. */
const TAKEN_OFF = 's5';

const STORAGE_KEY = 'depot';

function wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export class Depot implements DepotApi {
    /** Every delivery the depot took. The customer gets a text for each one. */
    texts: Delivery[] = [];

    private strength: Signal = 'good';
    private answers = 0;
    private listeners = new Set<(on: boolean) => void>();
    private watchers = new Set<() => void>();

    constructor(private readonly storage: Storage) {}

    signal = {
        isOn: () => this.strength !== 'none',
        subscribe: (listener: (on: boolean) => void) => {
            this.listeners.add(listener);

            return () => {
                this.listeners.delete(listener);
            };
        },
    };

    async getRound(): Promise<Stop[]> {
        await this.reach();

        const stops: Stop[] = [];

        for (const stop of ROUND) {
            const text = this.texts.find(delivery => delivery.stopId === stop.id);

            stops.push({ ...stop, deliveredAt: text ? text.deliveredAt : null });
        }

        await wait(300);

        return stops;
    }

    async reportDelivery(delivery: Delivery): Promise<void> {
        await this.reach();

        const refused = delivery.stopId === TAKEN_OFF;
        const known = this.texts.some(text => text.id === delivery.id);

        if (!refused && !known) {
            this.texts = [...this.texts, { ...delivery }];
            await this.storage.setItem(STORAGE_KEY, JSON.stringify(this.texts));
            this.tellWatchers();
        }

        this.answers += 1;

        if (this.strength === 'patchy' && this.answers % 2 === 1) {
            await wait(3_000);
            throw new NoSignal('No answer from the depot');
        }

        await wait(300);

        if (refused) throw new Refused('The office took this parcel off your round');
    }

    // Below is for the test panel in the app. Nothing in the real app can do this.

    async open(): Promise<void> {
        const saved = await this.storage.getItem(STORAGE_KEY);

        this.texts = saved ? (JSON.parse(saved) as Delivery[]) : [];
        this.tellWatchers();
    }

    async clear(): Promise<void> {
        this.texts = [];
        await this.storage.removeItem(STORAGE_KEY);
        this.tellWatchers();
    }

    getSignal(): Signal {
        return this.strength;
    }

    setSignal(signal: Signal): void {
        const wasOn = this.signal.isOn();

        this.strength = signal;
        this.tellWatchers();

        if (this.signal.isOn() === wasOn) return;

        for (const listener of [...this.listeners]) listener(!wasOn);
    }

    watch(watcher: () => void): () => void {
        this.watchers.add(watcher);

        return () => {
            this.watchers.delete(watcher);
        };
    }

    private async reach(): Promise<void> {
        await wait(200);

        if (this.strength === 'none') throw new NoSignal('No signal');
    }

    private tellWatchers(): void {
        for (const watcher of [...this.watchers]) watcher();
    }
}
