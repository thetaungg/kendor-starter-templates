// What docs/webhooks.md promises customers.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { after, before, beforeEach, test } from 'node:test';

import { createTables, dropTables, startReceiver } from '../testing/setup.js';

const { pool } = await import('../src/db.js');
const { createEvent, deliver } = await import('../src/webhooks.js');

const SECRET = 'whsec_test';
let receiver;

before(async () => {
    await createTables();
    receiver = await startReceiver();
    await pool.query('INSERT INTO endpoints (customer, url, secret) VALUES ($1, $2, $3)', [
        'test-shop',
        receiver.url,
        SECRET,
    ]);
});

beforeEach(() => {
    receiver.answer.status = 200;
    receiver.requests.length = 0;
});

after(async () => {
    receiver.server.close();
    await pool.end();
    await dropTables();
});

async function send(data = { tracking_number: 'PX-1', status: 'in_transit' }) {
    const id = await createEvent('test-shop', 'shipment.updated', data);

    await deliver(id);

    return id;
}

async function read(id) {
    const { rows } = await pool.query(
        'SELECT *, next_attempt_at > now() AS waits FROM deliveries WHERE id = $1',
        [id],
    );

    return rows[0];
}

test('an event reaches the customer', async () => {
    const id = await send();

    assert.equal(receiver.requests.length, 1);
    assert.equal(JSON.parse(receiver.requests[0].body).data.tracking_number, 'PX-1');
    assert.equal((await read(id)).status, 'delivered');
});

test('the signature is over the exact body the customer receives', async () => {
    await send({ tracking_number: 'PX-2', status: 'delivered', place: 'Tromsø', weight: 1.5 });

    const { body, headers } = receiver.requests[0];
    const expected = `sha256=${createHmac('sha256', SECRET).update(body).digest('hex')}`;

    assert.equal(headers['parcelry-signature'], expected);
});

test('a redirect is not a delivery, and is tried again', async () => {
    receiver.answer.status = 308;

    const delivery = await read(await send());

    assert.equal(delivery.status, 'pending');
    assert.equal(delivery.waits, true);
    assert.equal(delivery.last_status_code, 308);
});

for (const status of [401, 404, 429, 500, 503]) {
    test(`an answer of ${status} is tried again`, async () => {
        receiver.answer.status = status;

        const delivery = await read(await send());

        assert.equal(delivery.status, 'pending');
        assert.equal(delivery.waits, true);
    });
}

test('410 Gone stops the retries', async () => {
    receiver.answer.status = 410;

    assert.equal((await read(await send())).status, 'failed');
});

test('a delivery is given up after 8 tries', async () => {
    receiver.answer.status = 500;

    const id = await send();

    for (let attempt = 2; attempt <= 7; attempt += 1) await deliver(id);

    assert.equal((await read(id)).status, 'pending');

    await deliver(id);

    assert.equal((await read(id)).status, 'failed');
});

test('a retry that works is delivered', async () => {
    receiver.answer.status = 503;

    const id = await send();

    receiver.answer.status = 200;
    await deliver(id);

    assert.equal((await read(id)).status, 'delivered');
});
