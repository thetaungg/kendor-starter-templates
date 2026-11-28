import { randomUUID } from 'node:crypto';

import express from 'express';

import { jobs } from './jobs.js';
import { publish } from './queue.js';

export const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
    res.send('<h1>Jobs API</h1><p>POST /api/jobs queues a job; GET /api/jobs/:id shows its status.</p>');
});

app.post('/api/jobs', (req, res) => {
    if (typeof req.body?.type !== 'string') {
        res.status(400).json({ error: 'type is required' });
        return;
    }

    const job = { ...req.body, id: randomUUID() };

    jobs.set(job.id, { ...job, status: 'queued' });
    publish(job);
    res.status(202).json({ id: job.id, status: 'queued' });
});

app.get('/api/jobs/:id', (req, res) => {
    const job = jobs.get(req.params.id);

    if (!job) {
        res.status(404).json({ error: 'job not found' });
        return;
    }

    res.json(job);
});
