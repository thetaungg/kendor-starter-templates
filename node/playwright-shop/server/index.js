import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

import express from 'express';

import { pricing, totals } from './pricing.js';
import { PRODUCTS } from './products.js';

const PORT = Number(process.env.PORT ?? 3000);

// A fresh build hash on every start, like the CSS-in-JS class names in production.
const BUILD = randomBytes(3).toString('hex');

const carts = new Map();
const orders = new Map();
let nextOrder = 1042;

const behaviour = {
    removeItem(cart, productId) {
        cart.items = cart.items.filter(item => item.id !== productId);
    },
};

if (process.env.SHOP_MUTANT) {
    const { applyMutant } = await import('../checks/mutants.js');
    applyMutant(process.env.SHOP_MUTANT, { pricing, behaviour });
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function cartFor(req, res) {
    let id = req.cookies.cart;

    if (!id || !carts.has(id)) {
        id = randomUUID();
        carts.set(id, { items: [], coupon: null });
        res.cookie('cart', id, { httpOnly: true, sameSite: 'lax' });
    }

    return { id, cart: carts.get(id) };
}

function cartView(cart) {
    return { items: cart.items, coupon: cart.coupon, ...totals(cart.items, cart.coupon) };
}

function readCookies(req, _res, next) {
    req.cookies = {};

    for (const part of (req.headers.cookie ?? '').split(';')) {
        const [key, ...rest] = part.trim().split('=');

        if (key) {
            req.cookies[key] = decodeURIComponent(rest.join('='));
        }
    }

    next();
}

const app = express();

app.use(express.json());
app.use(readCookies);

const page = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

app.get(['/', '/cart', '/orders/:id'], (_req, res) => {
    res.type('html').send(page.replaceAll('__BUILD__', BUILD));
});

app.use(express.static(new URL('../public', import.meta.url).pathname, { index: false }));

app.get('/api/products', (_req, res) => {
    res.json(PRODUCTS);
});

app.get('/api/cart', (req, res) => {
    const { cart } = cartFor(req, res);

    res.json(cartView(cart));
});

app.post('/api/cart', async (req, res) => {
    const { cart } = cartFor(req, res);
    const product = PRODUCTS.find(p => p.id === req.body?.productId);

    if (!product) {
        res.status(404).json({ error: 'No such product' });
        return;
    }

    // The stock service is slow and uneven.
    await wait(100 + Math.floor(Math.random() * 1100));

    const line = cart.items.find(item => item.id === product.id);

    if (line) {
        line.quantity += 1;
    } else {
        cart.items.push({ ...product, quantity: 1 });
    }

    res.json(cartView(cart));
});

app.patch('/api/cart/:productId', (req, res) => {
    const { cart } = cartFor(req, res);
    const line = cart.items.find(item => item.id === req.params.productId);
    const quantity = Number(req.body?.quantity);

    if (!line || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        res.status(400).json({ error: 'Quantity must be 1 to 10' });
        return;
    }

    line.quantity = quantity;
    res.json(cartView(cart));
});

app.delete('/api/cart/:productId', (req, res) => {
    const { cart } = cartFor(req, res);

    behaviour.removeItem(cart, req.params.productId);
    res.json(cartView(cart));
});

app.post('/api/cart/coupon', (req, res) => {
    const { cart } = cartFor(req, res);
    const code = String(req.body?.code ?? '').trim().toUpperCase();

    if (totals(cart.items, code).discount === 0) {
        res.status(400).json({ error: "That code isn't valid" });
        return;
    }

    cart.coupon = code;
    res.json(cartView(cart));
});

app.post('/api/checkout', (req, res) => {
    const { cart } = cartFor(req, res);

    if (cart.items.length === 0) {
        res.status(400).json({ error: 'Your cart is empty' });
        return;
    }

    const id = `KS-${nextOrder}`;
    nextOrder += 1;

    const order = { id, items: cart.items, ...totals(cart.items, req.body?.coupon ?? null) };

    orders.set(id, order);
    cart.items = [];
    cart.coupon = null;

    res.json(order);
});

app.get('/api/orders/:id', (req, res) => {
    const order = orders.get(req.params.id);

    if (!order) {
        res.status(404).json({ error: 'No such order' });
        return;
    }

    res.json(order);
});

app.listen(PORT, () => {
    console.log(`Kestrel Supply on http://localhost:${PORT}`);
});
