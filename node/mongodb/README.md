# Express + MongoDB

A small products API on Express, backed by a real MongoDB database that runs inside the sandbox.

## Run it

The API is already running in the `app` terminal tab, and it restarts by itself when you save. MongoDB
runs in the `Database` tab.

Try these in the preview:

- `/` shows the home page.
- `/api/products` lists the products, and `/api/products?tag=desk` filters them.
- `/api/products/KB-01` shows one product.

## The database

- The app connects with `MONGODB_URI`, which is already set. You can also open a terminal and run
  `mongosh "$MONGODB_URI"` to look at the data.
- `db/seed.js` adds three products and a unique index on `sku`. It runs once, when the database is first
  created.
- Your documents stay while you work. Every grade starts with an empty database and runs the seed again.

## Test it

```bash
npm test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading.

## Files

- `src/app.js` holds the routes.
- `src/db.js` creates the database connection.
- `db/seed.js` fills the collection.
- `test/products.test.js` holds the tests.
