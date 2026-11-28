import express from 'express';

import { products } from './db.js';

export const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
    res.send('<h1>Products API</h1><p>Try <a href="/api/products">/api/products</a>.</p>');
});

// ?tag=desk keeps the products with that tag.
app.get('/api/products', async (req, res) => {
    const filter = {};

    if (typeof req.query.tag === 'string') {
        filter.tags = req.query.tag;
    }

    const list = await products.find(filter, { projection: { _id: 0 } }).sort({ sku: 1 }).toArray();

    res.json(list);
});

app.get('/api/products/:sku', async (req, res) => {
    const product = await products.findOne({ sku: req.params.sku }, { projection: { _id: 0 } });

    if (!product) {
        res.status(404).json({ error: 'product not found' });
        return;
    }

    res.json(product);
});

app.post('/api/products', async (req, res) => {
    const { sku, name, price } = req.body ?? {};

    if (typeof sku !== 'string' || typeof name !== 'string' || typeof price !== 'number') {
        res.status(400).json({ error: 'sku, name and price are required' });
        return;
    }

    const tags = Array.isArray(req.body.tags) ? req.body.tags : [];
    const product = { sku, name, price, tags };

    try {
        await products.insertOne({ ...product });
    } catch (error) {
        // 11000 is MongoDB's duplicate key error, from the unique index on sku.
        if (error.code === 11000) {
            res.status(409).json({ error: 'sku already exists' });
            return;
        }

        throw error;
    }

    res.status(201).json(product);
});
