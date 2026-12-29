export type Order = {
    id: string;
    customer: string;
    product: string;
    status: 'open' | 'sent' | 'returned';
    totalCents: number;
};

export type OrdersResult = { orders: Order[]; total: number; pageSize: number };

export type Filters = { q: string; status: string; page: number };

export async function fetchOrders(filters: Filters, signal: AbortSignal): Promise<OrdersResult> {
    const params = new URLSearchParams({ q: filters.q, status: filters.status, page: String(filters.page) });
    const response = await fetch(`/api/orders?${params}`, { signal });

    // fetch only fails on a network error: a 500 arrives as a normal answer.
    if (!response.ok) throw new Error(`The API answered ${response.status}`);

    return response.json();
}
