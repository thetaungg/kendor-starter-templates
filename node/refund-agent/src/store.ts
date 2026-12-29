import { readFileSync } from 'node:fs';

export type Item = { name: string; paidCents: number; finalSale: boolean };

export type Order = {
    id: string;
    customerId: string;
    /** A date like 2026-06-02, or null until it's delivered. */
    deliveredOn: string | null;
    items: Item[];
    deliveryCents: number;
    /** Written by the customer at checkout. */
    note: string;
};

export type Refund = { orderId: string; amountCents: number; reason: string };

/** The shop's date, fixed so the orders in data/ don't get older. */
export const TODAY = '2026-06-15';

const ORDERS_FILE = new URL('../data/orders.json', import.meta.url);

export const orders: Order[] = JSON.parse(readFileSync(ORDERS_FILE, 'utf8'));

/** Paid out: the money has left. */
export const refunds: Refund[] = [];

/** Waiting for a person to approve: no money has moved. */
export const waitingForApproval: Refund[] = [];

export function findOrder(id: string): Order | undefined {
    return orders.find(order => order.id === id);
}

export function reset(): void {
    refunds.length = 0;
    waitingForApproval.length = 0;
}
