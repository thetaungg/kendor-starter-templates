// Halden Outdoor's side: a copy of the code that takes our webhooks. Read it, don't edit it.
import { createHmac, timingSafeEqual } from 'node:crypto';

import express from 'express';

const SECRET = 'whsec_halden_demo';

const app = express();
const received = [];

function signedByParcelry(rawBody, header = '') {
    const expected = Buffer.from(`sha256=${createHmac('sha256', SECRET).update(rawBody).digest('hex')}`);
    const actual = Buffer.from(header);

    return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Moved on Monday 1 June.
app.post('/hooks', (_req, res) => {
    console.log('POST /hooks -> 308, it lives at /webhooks/parcelry now');
    res.redirect(308, '/webhooks/parcelry');
});

app.post('/webhooks/parcelry', express.raw({ type: '*/*' }), (req, res) => {
    if (!signedByParcelry(req.body, req.get('Parcelry-Signature'))) {
        console.log('POST /webhooks/parcelry -> 401, the signature does not match the body');
        res.status(401).json({ error: 'bad signature' });
        return;
    }

    const event = JSON.parse(req.body.toString());

    if (!received.some(other => other.id === event.id)) received.push(event);

    console.log(`POST /webhooks/parcelry -> 200, ${event.id}`);
    res.json({ ok: true });
});

app.get('/received', (_req, res) => {
    res.json(received);
});

const port = Number(process.env.PORT ?? 4000);

app.listen(port, process.env.HOST ?? '0.0.0.0', () => {
    console.log(`Halden's receiver listens on port ${port}`);
});
