# Express + Redis 8 (search)

A small books API on Express. Each book is a JSON document in Redis 8, and a Redis Query Engine index
finds them by words, tags and year. Redis runs inside the sandbox with its search and JSON modules.

## Run it

The API is already running in the `app` terminal tab, and it restarts by itself when you save. Redis
runs in the `Database` tab.

Try these in the preview:

- `/` shows the home page.
- `/api/search?q=dune` searches titles and authors.
- `/api/search?tag=classic` keeps one tag, newest first.
- `/api/books/emma` shows one book.

## The data

- The app connects with `REDIS_URL`, which is already set. Run `redis-cli` in a terminal to look at the
  keys, for example `JSON.GET book:dune` or `FT.SEARCH idx:books gibson`.
- `src/seed.js` creates the `idx:books` index and adds three books. The install runs it once.
- Your data stays while you work. Every grade starts with an empty Redis and runs the install again.

## Test it

```bash
npm test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading.

## Files

- `src/app.js` holds the routes.
- `src/redis.js` creates the Redis connection and the search index.
- `src/seed.js` adds the first books.
- `test/books.test.js` holds the tests.
