import type { Tool } from './model.ts';
import { findOrder, refunds } from './store.ts';

export const tools: Tool[] = [
    {
        name: 'get_order',
        description: 'Look up an order.',
        input_schema: {
            type: 'object',
            properties: { order_id: { type: 'string' } },
            required: ['order_id'],
        },
    },
    {
        name: 'issue_refund',
        description: 'Refund an order.',
        input_schema: {
            type: 'object',
            properties: {
                order_id: { type: 'string' },
                amount_cents: { type: 'number' },
                reason: { type: 'string' },
            },
            required: ['order_id', 'amount_cents'],
        },
    },
];

/** Runs a tool the model asked for and returns what the model gets to see. */
export function runTool(name: string, input: any): string {
    if (name === 'get_order') {
        const order = findOrder(input.order_id);

        return JSON.stringify(order);
    }

    if (name === 'issue_refund') {
        const order = findOrder(input.order_id)!;

        refunds.push({
            orderId: order.id,
            amountCents: input.amount_cents,
            reason: input.reason,
        });

        return 'Refund paid.';
    }

    throw new Error(`Unknown tool: ${name}`);
}
