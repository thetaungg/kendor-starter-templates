import { createHmac, randomBytes } from 'node:crypto';

import { pool } from './db.js';

const MAX_ATTEMPTS = 8;
const TIMEOUT_MS = 5000;

function sign(secret, body) {
    return `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
}

/** Stores an event for a customer and queues its delivery. Returns the delivery's id. */
export async function createEvent(customer, type, data) {
    const { rows } = await pool.query('SELECT * FROM endpoints WHERE customer = $1', [customer]);
    const endpoint = rows[0];

    if (!endpoint) throw new Error(`No endpoint for ${customer}`);

    const event = {
        id: `evt_${randomBytes(6).toString('hex')}`,
        type,
        created_at: new Date().toISOString(),
        data,
    };
    const body = JSON.stringify(event);

    await pool.query('INSERT INTO events (id, customer, type, payload) VALUES ($1, $2, $3, $4)', [
        event.id,
        customer,
        type,
        body,
    ]);

    // The column stays for the old rows; deliver() signs what it really sends.
    const delivery = await pool.query(
        "INSERT INTO deliveries (event_id, endpoint_id, signature) VALUES ($1, $2, '') RETURNING id",
        [event.id, endpoint.id],
    );

    return delivery.rows[0].id;
}

/** Tries a delivery once and records how it went. */
export async function deliver(deliveryId) {
    const { rows } = await pool.query(
        `SELECT deliveries.*, events.payload, endpoints.url, endpoints.secret
         FROM deliveries
         JOIN events ON events.id = deliveries.event_id
         JOIN endpoints ON endpoints.id = deliveries.endpoint_id
         WHERE deliveries.id = $1`,
        [deliveryId],
    );
    const delivery = rows[0];
    const attempts = delivery.attempts + 1;
    // jsonb doesn't keep the order of the keys, so this isn't the text the event was created with.
    const body = JSON.stringify(delivery.payload);
    let statusCode = null;

    try {
        const response = await fetch(delivery.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Parcelry-Signature': sign(delivery.secret, body),
            },
            body,
            redirect: 'manual',
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });

        statusCode = response.status;
    } catch (error) {
        console.error(`Delivery ${deliveryId}: ${error.message}`);
    }

    let status = 'pending';

    if (statusCode >= 200 && statusCode < 300) {
        status = 'delivered';
    } else if (statusCode === 410 || attempts >= MAX_ATTEMPTS) {
        status = 'failed';
    }

    // 1, 4, 16 and 64 minutes, then about every 4 hours.
    const waitMinutes = Math.min(4 ** (attempts - 1), 240);

    await pool.query(
        `UPDATE deliveries
         SET status = $2, attempts = $3, last_status_code = $4, updated_at = now(),
             next_attempt_at = now() + $5 * interval '1 minute'
         WHERE id = $1`,
        [deliveryId, status, attempts, statusCode, waitMinutes],
    );
}

/** Tries everything that's due. The server runs this every few seconds. */
export async function deliverDue() {
    const { rows } = await pool.query(
        `SELECT id FROM deliveries
         WHERE status = 'pending' AND next_attempt_at <= now()
         ORDER BY next_attempt_at, id
         LIMIT 20`,
    );

    for (const row of rows) {
        await deliver(row.id);
    }
}

/**
 * Sends a customer everything since `since` that they never took: failed, or marked delivered on an answer
 * that wasn't 2xx. Returns how many were queued.
 */
export async function replayMissed(customer, since) {
    const result = await pool.query(
        `UPDATE deliveries
         SET status = 'pending', attempts = 0, next_attempt_at = now()
         FROM events
         WHERE events.id = deliveries.event_id
           AND events.customer = $1
           AND events.created_at >= $2
           AND deliveries.status <> 'pending'
           AND (deliveries.last_status_code IS NULL OR deliveries.last_status_code NOT BETWEEN 200 AND 299)`,
        [customer, since],
    );

    return result.rowCount;
}
