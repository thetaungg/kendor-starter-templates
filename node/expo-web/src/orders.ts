export interface Order {
    id: number;
    customer: string;
    total: number;
}

export const sampleOrders: Order[] = [
    { id: 1, customer: 'Ada Lovelace', total: 42.5 },
    { id: 2, customer: 'Grace Hopper', total: 18 },
    { id: 3, customer: 'Alan Turing', total: 73.2 },
    { id: 4, customer: 'Katherine Johnson', total: 9.9 },
    { id: 5, customer: 'Linus Torvalds', total: 120 },
    { id: 6, customer: 'Margaret Hamilton', total: 64.75 },
];

/** Orders whose customer matches the search, in the order given. A blank search keeps them all. */
export function searchOrders(orders: Order[], query: string): Order[] {
    const text = query.trim().toLowerCase();

    return orders.filter(order => order.customer.toLowerCase().includes(text));
}
