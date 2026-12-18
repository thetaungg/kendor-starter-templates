interface Order {
    id: string;
    status: string;
    promised_date: string;
    shipped_at: string | null;
}

const base = process.env.ACME_API_URL ?? 'http://localhost:4000';

let token: { value: string; expiresAt: number } | null = null;

async function getToken(force = false): Promise<string> {
    if (!force && token && token.expiresAt - 30_000 > Date.now()) {
        return token.value;
    }

    const res = await fetch(`${base}/v1/auth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            client_id: process.env.ACME_CLIENT_ID,
            client_secret: process.env.ACME_CLIENT_SECRET,
        }),
    });

    if (!res.ok) {
        throw new Error(`Token request failed: ${res.status}`);
    }

    const body = (await res.json()) as { access_token: string; expires_in: number };
    token = { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };

    return token.value;
}

async function get(path: string): Promise<unknown> {
    for (let attempt = 0; attempt < 6; attempt += 1) {
        const res = await fetch(`${base}${path}`, {
            headers: { authorization: `Bearer ${await getToken()}` },
        });

        if (res.status === 429) {
            const wait = Number(res.headers.get('retry-after') ?? 1) * 1000;
            await new Promise(resolve => setTimeout(resolve, wait));
            continue;
        }

        if (res.status === 401) {
            await getToken(true);
            continue;
        }

        if (!res.ok) {
            throw new Error(`GET ${path} failed: ${res.status}`);
        }

        return res.json();
    }

    throw new Error(`GET ${path} kept failing`);
}

export async function fetchAllOrders(): Promise<Order[]> {
    const byId = new Map<string, Order>();
    let pageToken: string | null = null;

    do {
        const query: string = pageToken ? `&page_token=${pageToken}` : '';
        const page = (await get(`/v1/orders?limit=50${query}`)) as {
            data: Order[];
            meta: { next_page_token: string | null };
        };

        for (const order of page.data) {
            byId.set(order.id, order);
        }

        pageToken = page.meta.next_page_token;
    } while (pageToken);

    return [...byId.values()];
}

export function isAtRisk(order: Order, today = new Date()): boolean {
    if (order.status === 'cancelled' || order.shipped_at) {
        return false;
    }

    const cutoff = new Date(today);
    cutoff.setUTCDate(cutoff.getUTCDate() - 2);

    return new Date(order.promised_date) < cutoff;
}
