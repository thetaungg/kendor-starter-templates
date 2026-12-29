export type Order = {
    id: string;
    customer: string;
    product: string;
    status: 'open' | 'sent' | 'returned';
    totalCents: number;
};

export type OrdersResult = { orders: Order[]; total: number; pageSize: number };

export async function fetchOrders(q: string, status: string, page: number): Promise<OrdersResult> {
    const params = new URLSearchParams({ q, status, page: String(page) });
    const response = await fetch(`/api/orders?${params}`);

    return response.json();
}
