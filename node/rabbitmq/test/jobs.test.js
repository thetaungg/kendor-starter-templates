import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';

process.env.JOBS_QUEUE = `jobs-test-${randomUUID()}`;

const { app } = await import('../src/app.js');
const { channel, connection, QUEUE } = await import('../src/queue.js');
const { startWorker } = await import('../src/worker.js');

let server;
let base;

before(async () => {
    await startWorker();
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server.close();
    await channel.deleteQueue(QUEUE);
    await connection.close();
});

async function queueJob(body) {
    const response = await fetch(`${base}/api/jobs`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
    });

    return { status: response.status, body: await response.json() };
}

async function waitForStatus(id, status) {
    for (let attempt = 0; attempt < 50; attempt += 1) {
        const job = await (await fetch(`${base}/api/jobs/${id}`)).json();

        if (job.status === status) {
            return job;
        }

        await new Promise(resolve => setTimeout(resolve, 100));
    }

    throw new Error(`job ${id} never reached ${status}`);
}

test('queues a job and returns its id', async () => {
    const queued = await queueJob({ type: 'welcome-email', to: 'ada@example.com' });

    assert.equal(queued.status, 202);
    assert.equal(queued.body.status, 'queued');
});

test('the worker handles the job and marks it done', async () => {
    const queued = await queueJob({ type: 'resize-image', image: 'cat.png', width: 320 });
    const job = await waitForStatus(queued.body.id, 'done');

    assert.equal(job.result, 'image cat.png resized to 320px');
});

test('a job type no handler knows fails instead of coming back', async () => {
    const queued = await queueJob({ type: 'launch-rocket' });
    const job = await waitForStatus(queued.body.id, 'failed');

    assert.match(job.error, /unknown job type/);
});

test('rejects a job without a type', async () => {
    const queued = await queueJob({ to: 'nobody' });

    assert.equal(queued.status, 400);
});
