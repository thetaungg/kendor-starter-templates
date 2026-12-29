import type { Plugin } from 'vite';

import type { Order } from '../src/api';

const PRODUCTS = ['Solar lantern', 'Lawn mower', 'Lavender seeds', 'Clay pot', 'Rain barrel', 'Pruning shears'];
const PEOPLE = ['Ada Moore', 'Lars Holm', 'Lucia Romano', 'Omar Said', 'Lana Petrova', 'Tom Baker', 'Mei Lin'];
const STATUSES = ['open', 'sent', 'returned'] as const;
const PAGE_SIZE = 10;

function makeOrders(): Order[] {
    const orders: Order[] = [];

    for (let n = 1; n <= 210; n += 1) {
        orders.push({
            id: `FG-${1000 + n}`,
            customer: PEOPLE[n % PEOPLE.length],
            product: PRODUCTS[(n * 5) % PRODUCTS.length],
            status: STATUSES[Math.floor(n / 2) % STATUSES.length],
            totalCents: 900 + ((n * 737) % 18000),
        });
    }

    return orders;
}

const orders = makeOrders();

function wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** GET /api/orders?q=&status=&page= */
export function ordersApi(): Plugin {
    return {
        name: 'orders-api',
        configureServer(server) {
            server.middlewares.use('/api/orders', async (req, res) => {
                const params = new URL(req.url ?? '/', 'http://localhost').searchParams;
                const q = (params.get('q') ?? '').trim().toLowerCase();
                const status = params.get('status') ?? '';
                const page = Number(params.get('page') ?? 1);

                // A short search matches more, so it takes longer: 1.6 s for one letter, 0.3 s for a word.
                await wait(q === '' ? 500 : Math.max(300, 1900 - q.length * 300));

                res.setHeader('Content-Type', 'application/json');

                if (q === 'fail') {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: 'The database is on a break' }));
                    return;
                }

                const found = orders.filter(order => {
                    const text = `${order.id} ${order.customer} ${order.product}`.toLowerCase();

                    return text.includes(q) && (status === '' || order.status === status);
                });

                res.end(
                    JSON.stringify({
                        orders: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
                        total: found.length,
                        pageSize: PAGE_SIZE,
                    }),
                );
            });
        },
    };
}
