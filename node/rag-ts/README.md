# TypeScript RAG with pgvector

A question-answering API over a small help centre for a made-up bike shop, written in TypeScript with
Hono. A question is embedded with OpenAI, matched against the help centre's paragraphs in PostgreSQL with
pgvector, and answered by Claude, which cites its sources. Node runs the `.ts` files directly, so there is
no build step.

## Run it

The API is already running in the `app` terminal tab, and it restarts by itself when you save. Postgres
runs in the `Database` tab.

Try this in a terminal:

```bash
curl -s localhost:3000/api/ask -H 'content-type: application/json' -d '{"question": "Can I return a bike I rode?"}'
```

## Model calls

- The OpenAI and Anthropic clients need no setup: Kendor sets `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` and
  their base URLs. They're tokens for this sandbox, and the calls run on the organisation's keys.
- Embeddings need an OpenAI key and answers an Anthropic key. Without them the app still starts, and
  `/api/ask` returns an error.

## The database

- `db/schema.sql` turns on pgvector and creates the `chunks` table. It runs once, when the database is
  first created.
- `src/index-docs.ts` embeds every paragraph in `docs/` that isn't stored yet. The install runs it, and
  you can run it again after editing the docs: `npm run index`.
- The app connects with `DATABASE_URL`, which is already set. Run `psql` in a terminal to look at the
  rows.

## Test it

```bash
npm test
```

Or click **Run tests** in the Tests view. The tests use fake models, so they make no model calls and
need no key, and a table of their own, so your rows don't change their results. `npm run typecheck`
checks the types.

## Files

- `src/app.ts` holds the routes.
- `src/rag.ts` splits, embeds, stores, searches and answers.
- `src/indexer.ts` and `src/index-docs.ts` fill the table.
- `docs/` holds the help centre.
- `test/ask.test.ts` holds the tests.
