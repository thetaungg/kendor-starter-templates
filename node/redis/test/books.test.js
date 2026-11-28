import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { app } from '../src/app.js';
import { redis } from '../src/redis.js';

let server;
let base;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server.close();
    await redis.quit();
});

async function search(params) {
    const response = await fetch(`${base}/api/search?${new URLSearchParams(params)}`);

    return response.json();
}

test('finds a seeded book by a word in its title', async () => {
    const result = await search({ q: 'dune' });

    assert.equal(result.books[0].author, 'Frank Herbert');
});

test('keeps one tag, newest first', async () => {
    const result = await search({ tag: 'classic' });
    const ids = result.books.map(book => book.id);

    assert.deepEqual(ids, ['dune', 'emma']);
});

test('a new book is searchable straight away', async () => {
    const created = await fetch(`${base}/api/books`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: 'hyperion', title: 'Hyperion', author: 'Dan Simmons', year: 1989, tags: ['scifi'] }),
    });
    const result = await search({ q: 'simmons' });

    assert.equal(created.status, 201);
    assert.equal(result.books[0].id, 'hyperion');
});

test('reads one book, or 404', async () => {
    const found = await fetch(`${base}/api/books/emma`);
    const missing = await fetch(`${base}/api/books/nope`);

    assert.equal((await found.json()).year, 1815);
    assert.equal(missing.status, 404);
});
