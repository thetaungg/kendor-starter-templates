import { vi } from 'vitest';

import type { Order, OrdersResult } from '../src/api';

export type Request = {
    q: string;
    status: string;
    page: string;
    answer: (orders: Order[], total?: number) => void;
    fail: () => void;
};

export function order(id: string, product: string): Order {
    return { id, customer: 'Ada Moore', product, status: 'open', totalCents: 1200 };
}

/** Stands in for the API. Requests wait in the returned list until the test answers them. */
export function fakeApi(): Request[] {
    const requests: Request[] = [];

    vi.stubGlobal('fetch', (input: string | URL | globalThis.Request, init?: RequestInit) => {
        const address = input instanceof globalThis.Request ? input.url : String(input);
        const params = new URL(address, 'http://localhost').searchParams;
        const signal = init?.signal ?? (input instanceof globalThis.Request ? input.signal : null);

        return new Promise<Response>((resolve, reject) => {
            signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));

            requests.push({
                q: params.get('q') ?? '',
                status: params.get('status') ?? '',
                page: params.get('page') || '1',
                answer: (orders, total = orders.length) => {
                    const body: OrdersResult = { orders, total, pageSize: 10 };

                    resolve(Response.json(body));
                },
                fail: () => resolve(Response.json({ error: 'Broken' }, { status: 500 })),
            });
        });
    });

    return requests;
}
