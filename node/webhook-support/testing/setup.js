// The tests get tables of their own: the running app would pick up their deliveries otherwise.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

import pg from 'pg';

export const SCHEMA = `webhook_tests_${process.pid}`;

process.env.PGOPTIONS = `-c search_path=${SCHEMA}`;

export async function createTables() {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

    await client.connect();
    await client.query(`CREATE SCHEMA ${SCHEMA}`);
    await client.query(await readFile(new URL('../db/01-schema.sql', import.meta.url), 'utf8'));
    await client.end();
}

export async function dropTables() {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

    await client.connect();
    await client.query(`DROP SCHEMA ${SCHEMA} CASCADE`);
    await client.end();
}

/** A customer that answers with `answer.status` and remembers what it got. */
export async function startReceiver() {
    const answer = { status: 200 };
    const requests = [];

    const server = createServer(async (req, res) => {
        const chunks = [];

        for await (const chunk of req) chunks.push(chunk);

        requests.push({ headers: req.headers, body: Buffer.concat(chunks) });
        res.writeHead(answer.status, answer.status === 308 ? { Location: '/elsewhere' } : {}).end();
    });

    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

    return { answer, requests, server, url: `http://127.0.0.1:${server.address().port}/hooks` };
}
