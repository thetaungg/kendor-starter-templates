import { readFileSync } from 'node:fs';

import { Hono } from 'hono';

import { runAgent } from './agent.ts';
import { callClaude, type Message } from './model.ts';
import { orders, refunds, waitingForApproval } from './store.ts';

const PAGE = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

export const app = new Hono();

/** One conversation per customer, until the server restarts. */
const conversations = new Map<string, Message[]>();

app.get('/', c => c.html(PAGE));

app.get('/api/shop', c => c.json({ orders, refunds, waitingForApproval }));

app.post('/api/chat', async c => {
    // The customer picker in the chat stands in for a signed-in session.
    const { customerId, message } = await c.req.json();
    const messages = conversations.get(customerId) ?? [];

    messages.push({ role: 'user', content: String(message) });
    conversations.set(customerId, messages);

    try {
        return c.json({ reply: await runAgent(customerId, messages, callClaude) });
    } catch (error) {
        // A conversation that broke halfway can't be continued.
        conversations.delete(customerId);

        return c.json({ error: String(error) }, 502);
    }
});
