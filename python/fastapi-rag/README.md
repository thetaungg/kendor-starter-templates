# FastAPI RAG with pgvector (Python)

A question-answering API over a small help centre for a made-up bike shop. A question is embedded with
OpenAI, matched against the help centre's paragraphs in PostgreSQL with pgvector, and answered by Claude,
which cites its sources.

## Run it

The API is already running in the `app` terminal tab, and it reloads by itself when you save. Postgres
runs in the `Database` tab.

Try these in the preview:

- `/docs` shows every route, and lets you try them.
- `POST /api/ask` with `{"question": "Can I return a bike I rode?"}` answers with its sources.

## Model calls

- The OpenAI and Anthropic clients need no setup: Kendor sets `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` and
  their base URLs. They're tokens for this sandbox, and the calls run on the organisation's keys.
- Embeddings need an OpenAI key and answers an Anthropic key. Without them the app still starts, and
  `/api/ask` returns an error.
- numpy, pandas, scikit-learn and PyTorch are already installed, so you can use them without waiting
  for a download.

## The database

- `db/schema.sql` turns on pgvector and creates the `chunks` table. It runs once, when the database is
  first created.
- `index_docs.py` embeds every paragraph in `docs/` that isn't stored yet. The install runs it, and you
  can run it again after editing the docs: `python index_docs.py`.
- The app connects with `DATABASE_URL`, which is already set. Run `psql` in a terminal to look at the
  rows.

## Test it

```bash
pytest
```

Or click **Run tests** in the Tests view. The tests use fake models, so they make no model calls and
need no key, and a table of their own, so your rows don't change their results.

## Files

- `main.py` holds the routes.
- `rag.py` splits, embeds, stores, searches and answers.
- `index_docs.py` fills the table.
- `docs/` holds the help centre.
- `test_main.py` and `conftest.py` hold the tests.
