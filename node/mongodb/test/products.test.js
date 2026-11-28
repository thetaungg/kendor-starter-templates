import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';

import { app } from '../src/app.js';
import { client } from '../src/db.js';

let server;
let base;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server.close();
    await client.close();
});

function post(body) {
    return fetch(`${base}/api/products`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
    });
}

test('lists the seeded products', async () => {
    const response = await fetch(`${base}/api/products`);
    const skus = (await response.json()).map(product => product.sku);

    assert.equal(response.status, 200);
    assert.ok(skus.includes('KB-01'));
    assert.ok(skus.includes('LMP-03'));
});

test('filters by tag', async () => {
    const response = await fetch(`${base}/api/products?tag=light`);
    const skus = (await response.json()).map(product => product.sku);

    assert.deepEqual(skus, ['LMP-03']);
});

test('finds one product by sku, or 404', async () => {
    const found = await fetch(`${base}/api/products/MS-02`);
    const missing = await fetch(`${base}/api/products/NOPE`);

    assert.equal((await found.json()).name, 'Wireless mouse');
    assert.equal(missing.status, 404);
});

test('creates a product and refuses the same sku twice', async () => {
    // A fresh sku, so the test also passes against the session's database, which keeps earlier runs.
    const sku = `T-${randomUUID()}`;
    const created = await post({ sku, name: 'Monitor arm', price: 59 });
    const again = await post({ sku, name: 'Monitor arm', price: 59 });

    assert.equal(created.status, 201);
    assert.equal(again.status, 409);
});

test('rejects a product without a price', async () => {
    const response = await post({ sku: 'X-1', name: 'No price' });

    assert.equal(response.status, 400);
});
