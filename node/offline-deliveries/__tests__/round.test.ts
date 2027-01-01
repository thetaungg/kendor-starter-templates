import { Depot } from '../server/depot';
import { createRound, type Round } from '../src/round';
import type { Storage } from '../src/storage';

const MINUTE = 60_000;

function memoryStorage(): Storage {
    const values = new Map<string, string>();

    return {
        getItem: async key => values.get(key) ?? null,
        setItem: async (key, value) => void values.set(key, value),
        removeItem: async key => void values.delete(key),
    };
}

let phone: Storage;
let depot: Depot;

/** Opens the app. Call `close` to stop it, the way swiping it away does. */
async function openApp(): Promise<{ round: Round; close: () => void }> {
    const round = createRound({ api: depot, storage: phone });
    const close = round.start();

    await pass(2_000);

    return { round, close };
}

async function pass(ms: number): Promise<void> {
    await jest.advanceTimersByTimeAsync(ms);
}

function isDelivered(round: Round, stopId: string): boolean {
    const stop = round.getState().stops.find(option => option.id === stopId);

    return Boolean(stop?.deliveredAt);
}

function textsFor(stopId: string): number {
    return depot.texts.filter(text => text.stopId === stopId).length;
}

beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2027-01-05T09:00:00Z') });
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    phone = memoryStorage();
    depot = new Depot(memoryStorage());
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

test('with signal, a delivery reaches the depot', async () => {
    const { round } = await openApp();

    void round.markDelivered('s1');
    await pass(MINUTE);

    expect(textsFor('s1')).toBe(1);
    expect(isDelivered(round, 's1')).toBe(true);
    expect(round.getState().waiting).toBe(0);
});

test('without signal, a delivery stays marked and is counted as waiting', async () => {
    const { round } = await openApp();

    depot.setSignal('none');
    void round.markDelivered('s1');
    void round.markDelivered('s2');
    await pass(MINUTE);
    void round.refresh();
    await pass(MINUTE);

    expect(isDelivered(round, 's1')).toBe(true);
    expect(isDelivered(round, 's2')).toBe(true);
    expect(round.getState().waiting).toBe(2);
});

test('deliveries are sent by themselves when the signal is back', async () => {
    const { round } = await openApp();

    depot.setSignal('none');
    void round.markDelivered('s1');
    void round.markDelivered('s2');
    await pass(MINUTE);
    depot.setSignal('good');
    await pass(2 * MINUTE);

    expect(textsFor('s1')).toBe(1);
    expect(textsFor('s2')).toBe(1);
    expect(isDelivered(round, 's1')).toBe(true);
    expect(round.getState().waiting).toBe(0);
});

test('the depot gets the time at the door, not the time it was sent', async () => {
    const { round } = await openApp();

    depot.setSignal('none');

    const atTheDoor = Date.now();

    void round.markDelivered('s1');
    await pass(30 * MINUTE);
    depot.setSignal('good');
    await pass(2 * MINUTE);

    const sent = depot.texts.find(text => text.stopId === 's1');

    expect(sent).toBeDefined();
    expect(Math.abs(new Date(sent!.deliveredAt).getTime() - atTheDoor)).toBeLessThan(MINUTE);
});

test('closing the app loses nothing', async () => {
    const first = await openApp();

    depot.setSignal('none');
    void first.round.markDelivered('s1');
    await pass(MINUTE);
    first.close();

    const { round } = await openApp();

    expect(isDelivered(round, 's1')).toBe(true);
    expect(round.getState().waiting).toBe(1);

    depot.setSignal('good');
    await pass(2 * MINUTE);

    expect(textsFor('s1')).toBe(1);
    expect(round.getState().waiting).toBe(0);
});

test('a lost answer is sent again without a second text', async () => {
    const { round } = await openApp();

    depot.setSignal('patchy');
    void round.markDelivered('s1');
    await pass(5 * MINUTE);

    expect(textsFor('s1')).toBe(1);
    expect(isDelivered(round, 's1')).toBe(true);
    expect(round.getState().waiting).toBe(0);
});

test('two quick taps send one text', async () => {
    const { round } = await openApp();

    void round.markDelivered('s1');
    void round.markDelivered('s1');
    await pass(2 * MINUTE);

    expect(textsFor('s1')).toBe(1);
});

test('a delivery the depot refuses is shown, and holds up nothing behind it', async () => {
    const { round } = await openApp();

    depot.setSignal('none');
    void round.markDelivered('s5');
    void round.markDelivered('s6');
    await pass(MINUTE);
    depot.setSignal('good');
    await pass(2 * MINUTE);

    expect(textsFor('s6')).toBe(1);
    expect(round.getState().waiting).toBe(0);
    expect(round.getState().problems).toEqual([
        { stopId: 's5', message: 'The office took this parcel off your round' },
    ]);
});
