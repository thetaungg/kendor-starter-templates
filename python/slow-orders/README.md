# The orders page got slow

Marlow Foods delivers to restaurants. The people who answer the phone keep the orders page open all day.
It was quick when it was built, with a thousand orders. There are 200,000 now, and Tess, who runs the desk,
has started timing it out loud on calls.

> The first page takes more than a second, and so does picking a day. That's when I'm the only one on it.
> Can you fix it before the summer season? It has to show exactly what it shows today.

You have **45 minutes**.

## What we need

1. **Measure first.** Find out where the time goes, and write it in [`NOTES.md`](NOTES.md).
2. **Make the page fast**: the first page, the search by customer, the filter by day, and going far back.
3. **Same answers.** The same orders, in the same order, with the same totals.
4. **Say what it costs.** An index isn't free. Note what you added, why, and what you left out.

## Working here

- The **preview** is the orders page. It shows how long each request took and how many queries it ran.
- `psql` in a terminal opens the database. `EXPLAIN (ANALYZE, BUFFERS)` is your friend, and `\d orders`
  shows a table's indexes.
- Put schema changes in a new file in `migrations/`, like `002-something.sql`, then run `python migrate.py`.
  Each file runs once.
- The **Tests** tab runs your migrations, then checks the answers, the number of queries and the plans.

```
orders.py        the queries
main.py          the API and the page
migrations/      changes to the database: yours go here
db/seed.sql      the tables and the data (read-only)
```

Keep `list_orders(conn, ...)`, what it takes and what it returns: the page and the tests use it. To page far
back you may add a new argument. `page` has to keep working.
