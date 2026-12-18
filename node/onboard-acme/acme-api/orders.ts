// Acme's orders, generated the same way on every start, with dates relative to today.

export type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export interface AcmeOrder {
    id: string;
    customer: string;
    status: OrderStatus;
    promised_date: string;
    shipped_at: string | null;
    total_cents: number;
    currency: 'EUR';
    store: string;
}

const CUSTOMERS = [
    'Bakery Nord',
    'Café Lumen',
    'Hotel Sol',
    'Kiosk 24',
    'Marta Ribeiro',
    'Oficina Verde',
    'Padaria Central',
    'Pedro Alves',
    'Restaurante Mar',
    'Studio Onze',
];

const STORES = ['Lisbon', 'Porto', 'Braga'];

const STATUSES: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered', 'delivered', 'cancelled'];

function random(seed: number): () => number {
    let state = seed;

    return () => {
        state = (state * 1103515245 + 12345) % 2147483648;

        return state / 2147483648;
    };
}

function isoDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function buildOrders(): AcmeOrder[] {
    const next = random(42);
    const today = new Date();
    const orders: AcmeOrder[] = [];

    for (let i = 0; i < 430; i += 1) {
        const promised = new Date(today);
        promised.setUTCDate(today.getUTCDate() - 20 + Math.floor(next() * 28));

        const status = STATUSES[Math.floor(next() * STATUSES.length)];

        let shippedAt: string | null = null;

        if (status === 'shipped' || status === 'delivered') {
            const shipped = new Date(promised);
            shipped.setUTCDate(promised.getUTCDate() - 2 + Math.floor(next() * 5));
            shippedAt = shipped.toISOString();
        }

        orders.push({
            id: `ACM-${10001 + i}`,
            customer: CUSTOMERS[Math.floor(next() * CUSTOMERS.length)],
            status,
            promised_date: isoDay(promised),
            shipped_at: shippedAt,
            total_cents: 1500 + Math.floor(next() * 48000),
            currency: 'EUR',
            store: STORES[Math.floor(next() * STORES.length)],
        });
    }

    return orders;
}

export const ORDERS = buildOrders();
