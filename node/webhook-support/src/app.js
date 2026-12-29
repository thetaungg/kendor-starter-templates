import { fileURLToPath } from 'node:url';

import express from 'express';

import { pool } from './db.js';
import { createEvent, deliver } from './webhooks.js';

export const app = express();

app.use(express.json());
app.use(express.static(fileURLToPath(new URL('../public', import.meta.url))));

app.get('/api/deliveries', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT deliveries.id, events.id AS event_id, events.customer, events.created_at, endpoints.url,
                deliveries.status, deliveries.attempts, deliveries.last_status_code
         FROM deliveries
         JOIN events ON events.id = deliveries.event_id
         JOIN endpoints ON endpoints.id = deliveries.endpoint_id
         WHERE $1::text IS NULL OR events.customer = $1
         ORDER BY events.created_at DESC
         LIMIT 100`,
        [req.query.customer ?? null],
    );

    res.json(rows);
});

app.post('/api/deliveries/:id/retry', async (req, res) => {
    await deliver(Number(req.params.id));
    res.json({ ok: true });
});

app.post('/api/events', async (req, res) => {
    const { customer, type, data } = req.body;
    const deliveryId = await createEvent(customer, type, data);

    await deliver(deliveryId);
    res.status(201).json({ deliveryId });
});
