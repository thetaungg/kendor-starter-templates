// Acme's orders API as it runs in production. It isn't ours: we can't change it, only work with it.
import { randomBytes } from 'node:crypto';

import express from 'express';

import { ORDERS } from './orders.js';

const CLIENT_ID = 'kendor-integration';
const CLIENT_SECRET = 'acme-sandbox-secret';
const TOKEN_SECONDS = 300;
const MAX_LIMIT = 50;

const tokens = new Map<string, number>();

const app = express();
app.use(express.json());

app.post('/v1/auth/token', (req, res) => {
    const { client_id: clientId, client_secret: clientSecret } = req.body ?? {};

    if (clientId !== CLIENT_ID || clientSecret !== CLIENT_SECRET) {
        res.status(401).json({ error: 'invalid_client' });

        return;
    }

    const token = randomBytes(16).toString('hex');
    tokens.set(token, Date.now() + TOKEN_SECONDS * 1000);

    res.json({ access_token: token, token_type: 'bearer', expires_in: TOKEN_SECONDS });
});

app.use('/v1', (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const token = header.replace(/^Bearer\s+/i, '');
    const expiresAt = tokens.get(token);

    if (!expiresAt) {
        res.status(401).json({ error: 'invalid_token' });

        return;
    }

    if (expiresAt < Date.now()) {
        res.status(401).json({ error: 'token_expired' });

        return;
    }

    // Production sheds load at random.
    if (Math.random() < 0.08) {
        res.set('Retry-After', '2').status(429).json({ error: 'rate_limited' });

        return;
    }

    next();
});

app.get('/v1/orders', (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, MAX_LIMIT);
    const start = req.query.page_token ? Number(Buffer.from(String(req.query.page_token), 'base64url')) : 0;

    if (!Number.isInteger(start) || start < 0) {
        res.status(400).json({ error: 'bad_page_token' });

        return;
    }

    const page = ORDERS.slice(start, start + limit);
    const end = start + limit;

    // Starts the next page on this page's last order, as Acme's API has done since 2019.
    const nextStart = end - 1;
    const nextToken = end < ORDERS.length ? Buffer.from(String(nextStart)).toString('base64url') : null;

    res.json({ data: page, meta: { next_page_token: nextToken } });
});

app.get('/v1/orders/:id', (req, res) => {
    const order = ORDERS.find(o => o.id === req.params.id);

    if (!order) {
        res.status(404).json({ error: 'not_found' });

        return;
    }

    res.json({ data: order });
});

app.listen(4000, '0.0.0.0', () => {
    console.log('Acme orders API on http://localhost:4000');
});
