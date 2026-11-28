import express from 'express';

import { BOOK_INDEX, BOOK_PREFIX, ensureBookIndex, redis } from './redis.js';

export const app = express();

app.use(express.json());

await ensureBookIndex();

app.get('/', (_req, res) => {
    res.send('<h1>Books API</h1><p>Try <a href="/api/search?q=dune">/api/search?q=dune</a>.</p>');
});

app.get('/api/books/:id', async (req, res) => {
    const book = await redis.json.get(`${BOOK_PREFIX}${req.params.id}`);

    if (!book) {
        res.status(404).json({ error: 'book not found' });
        return;
    }

    res.json(book);
});

app.post('/api/books', async (req, res) => {
    const { id, title, author, year } = req.body ?? {};

    if (typeof id !== 'string' || typeof title !== 'string' || typeof year !== 'number') {
        res.status(400).json({ error: 'id, title and year are required' });
        return;
    }

    const tags = Array.isArray(req.body.tags) ? req.body.tags : [];
    const book = { id, title, author: author ?? '', year, tags };

    await redis.json.set(`${BOOK_PREFIX}${id}`, '$', book);
    res.status(201).json(book);
});

// ?q= searches titles and authors, ?tag= keeps one tag; the newest books come first.
app.get('/api/search', async (req, res) => {
    const parts = [];

    if (typeof req.query.q === 'string' && req.query.q.trim()) {
        parts.push(req.query.q.trim());
    }

    if (typeof req.query.tag === 'string' && req.query.tag.trim()) {
        parts.push(`@tags:{${req.query.tag.trim()}}`);
    }

    const query = parts.length > 0 ? parts.join(' ') : '*';
    const result = await redis.ft.search(BOOK_INDEX, query, {
        SORTBY: { BY: 'year', DIRECTION: 'DESC' },
        LIMIT: { from: 0, size: 20 },
    });

    const books = [];

    // The client parses each JSON document into `value`; the sort field can come along as a string.
    for (const document of result.documents) {
        const { id, title, author, year, tags } = document.value;

        books.push({ id, title, author, year: Number(year), tags });
    }

    res.json({ total: result.total, books });
});
