import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';

// A table of the tests' own, set before rag.ts reads it, so your rows don't change their results.
process.env.CHUNKS_TABLE = `chunks_test_${randomUUID().replaceAll('-', '')}`;

const { createApp } = await import('../src/app.ts');
const { indexDocs } = await import('../src/indexer.ts');
const { createTable, dropTable, pool, TABLE } = await import('../src/rag.ts');

const DIMENSIONS = 1536;

/** Words hashed into buckets: texts that share words land close together, and no model is called. */
export async function fakeEmbed(texts: string[]): Promise<number[][]> {
    const vectors: number[][] = [];

    for (const text of texts) {
        const vector = new Array<number>(DIMENSIONS).fill(0);

        for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
            const bucket = Number(BigInt(`0x${createHash('md5').update(word).digest('hex')}`) % BigInt(DIMENSIONS));
            vector[bucket] += 1;
        }

        let sum = 0;

        for (const value of vector) {
            sum += value * value;
        }

        const length = Math.sqrt(sum) || 1;
        const normalised: number[] = [];

        for (const value of vector) {
            normalised.push(value / length);
        }

        vectors.push(normalised);
    }

    return vectors;
}

type Asked = { question: string; chunks: { source: string }[] };
const asked: Asked[] = [];

const app = createApp({
    embed: fakeEmbed,
    answer: async (question, chunks) => {
        asked.push({ question, chunks });

        return `From ${chunks[0].source}`;
    },
});

function ask(question: unknown) {
    return app.request('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question }),
    });
}

before(async () => {
    await createTable(TABLE);
    await indexDocs(TABLE, fakeEmbed);
});

after(async () => {
    await dropTable(TABLE);
    await pool.end();
});

test('health returns ok', async () => {
    const res = await app.request('/api/health');

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
});

test('ask finds the matching doc', async () => {
    const res = await ask('How many days do I have to return a bike for a refund?');
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.sources[0].source, 'returns.md');
    assert.equal(body.answer, 'From returns.md');
});

test('ask gives the answerer the question and three chunks', async () => {
    asked.length = 0;

    await ask('Do you ship to Norway and Switzerland?');

    assert.equal(asked[0].question, 'Do you ship to Norway and Switzerland?');
    assert.equal(asked[0].chunks.length, 3);
    assert.equal(asked[0].chunks[0].source, 'shipping.md');
});

test('ask rejects an empty question', async () => {
    const res = await ask('');

    assert.equal(res.status, 422);
});

test('indexing twice adds nothing new', async () => {
    assert.equal(await indexDocs(TABLE, fakeEmbed), 0);
});
