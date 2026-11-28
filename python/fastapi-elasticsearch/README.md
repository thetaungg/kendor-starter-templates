# FastAPI + Elasticsearch (Python)

A small article search API on FastAPI, backed by a real Elasticsearch 9 that runs inside the sandbox.
Search ranks title matches above body matches, forgives typos, and filters by tag.

## Run it

The API is already running in the `app` terminal tab, and it reloads by itself when you save.
Elasticsearch runs in the `Database` tab.

Try these in the preview:

- `/api/articles/search?q=kafka` searches titles and bodies.
- `/api/articles/search?tag=performance` keeps one tag.
- `/api/tags` counts the articles per tag.
- `/docs` shows every route, and lets you try them.

## The index

- The app connects with `ELASTICSEARCH_URL`, which is already set. From a terminal:
  `curl "$ELASTICSEARCH_URL/articles/_search?q=python"`.
- `seed.py` creates the `articles` index and adds five articles. The install runs it once.
- Your articles stay while you work. Every grade starts with an empty Elasticsearch.

## Test it

```bash
pytest
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading. The tests use an
index of their own, so the articles you add don't change their results.

## Files

- `main.py` holds the routes.
- `search.py` connects to Elasticsearch and defines the index.
- `seed.py` adds the first articles.
- `test_main.py` holds the tests.
