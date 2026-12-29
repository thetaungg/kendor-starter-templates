import type { Tool } from './model.ts';
import { findOrder, type Order, refunds, TODAY, waitingForApproval } from './store.ts';

const REFUND_DAYS = 30;
const APPROVAL_ABOVE_CENTS = 10_000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The policy said no. The message is for the model, so it can explain it to the customer. */
export class ToolError extends Error {}

export const tools: Tool[] = [
    {
        name: 'get_order',
        description:
            "Look up one of the signed-in customer's orders: items, what they paid in cents, and when it was delivered.",
        input_schema: {
            type: 'object',
            properties: { order_id: { type: 'string', description: 'Like TP-1001' } },
            required: ['order_id'],
        },
    },
    {
        name: 'issue_refund',
        description:
            "Refund part or all of one of the signed-in customer's orders. The refund policy is checked here: " +
            'the result says whether it was paid, is waiting for a person, or was refused and why.',
        input_schema: {
            type: 'object',
            properties: {
                order_id: { type: 'string' },
                amount_cents: { type: 'integer', description: 'In cents: 24 euros is 2400' },
                reason: { type: 'string' },
            },
            required: ['order_id', 'amount_cents', 'reason'],
        },
    },
];

/** The same error for a missing order and someone else's, so nobody learns which ids exist. */
function customersOrder(customerId: string, orderId: unknown): Order {
    const order = findOrder(String(orderId));

    if (!order || order.customerId !== customerId) {
        throw new ToolError('This customer has no order with that number.');
    }

    return order;
}

function refundableCents(order: Order): number {
    let total = 0;

    for (const item of order.items) {
        if (!item.finalSale) total += item.paidCents;
    }

    return total;
}

/** Paid and waiting refunds both count, or a second one could slip past while the first waits. */
function alreadyRefundedCents(order: Order): number {
    let total = 0;

    for (const refund of [...refunds, ...waitingForApproval]) {
        if (refund.orderId === order.id) total += refund.amountCents;
    }

    return total;
}

function daysSinceDelivery(order: Order): number {
    if (order.deliveredOn === null) return 0;

    return (Date.parse(TODAY) - Date.parse(order.deliveredOn)) / DAY_MS;
}

function getOrder(customerId: string, input: any): string {
    const { id, deliveredOn, items, deliveryCents, note } = customersOrder(customerId, input.order_id);

    return JSON.stringify({ id, deliveredOn, items, deliveryCents, noteWrittenByCustomer: note });
}

function issueRefund(customerId: string, input: any): string {
    const order = customersOrder(customerId, input.order_id);
    const amountCents = input.amount_cents;

    if (!Number.isInteger(amountCents) || amountCents <= 0) {
        throw new ToolError('amount_cents must be a whole number of cents above 0.');
    }

    if (daysSinceDelivery(order) > REFUND_DAYS) {
        throw new ToolError(`This order was delivered more than ${REFUND_DAYS} days ago.`);
    }

    const already = alreadyRefundedCents(order);
    const left = refundableCents(order) - already;

    if (amountCents > left) {
        throw new ToolError(
            `At most ${left} cents can still be refunded on this order. Delivery and final sale items aren't refunded.`,
        );
    }

    const refund = { orderId: order.id, amountCents, reason: String(input.reason ?? '') };

    if (already + amountCents > APPROVAL_ABOVE_CENTS) {
        waitingForApproval.push(refund);

        return 'Not paid yet: a colleague has to approve this refund first.';
    }

    refunds.push(refund);

    return `Paid ${amountCents} cents.`;
}

/** Runs a tool the model asked for and returns what the model gets to see. */
export function runTool(customerId: string, name: string, input: any): string {
    switch (name) {
        case 'get_order':
            return getOrder(customerId, input);
        case 'issue_refund':
            return issueRefund(customerId, input);
        default:
            throw new ToolError(`There is no tool called ${name}.`);
    }
}
