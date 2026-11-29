import { Hono } from 'hono';

import { type Answer, answer, type Embed, embed, search, TABLE } from './rag.ts';

// The models come in as arguments, so the tests can pass fakes and run without model access.
export function createApp(models: { embed: Embed; answer: Answer } = { embed, answer }) {
    const app = new Hono();

    app.get('/api/health', c => c.json({ status: 'ok' }));

    app.post('/api/ask', async c => {
        const body = await c.req.json().catch(() => ({}));
        const question = typeof body.question === 'string' ? body.question.trim() : '';

        if (!question || question.length > 500) {
            return c.json({ error: 'question must be 1 to 500 characters' }, 422);
        }

        const [vector] = await models.embed([question]);
        const chunks = await search(TABLE, vector, 3);

        if (chunks.length === 0) {
            return c.json({ error: "the docs aren't indexed yet: run node src/index-docs.ts" }, 503);
        }

        const sources: { source: string; excerpt: string }[] = [];

        for (const chunk of chunks) {
            sources.push({ source: chunk.source, excerpt: chunk.content });
        }

        return c.json({ answer: await models.answer(question, chunks), sources });
    });

    return app;
}
