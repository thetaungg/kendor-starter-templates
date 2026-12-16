# Fix the nightly orders load

A pandas job that loads two messy CSV exports into PostgreSQL failed last night, and nothing was
loaded. Get it loading again, and loading the right rows.

Every night, the shop's backend exports `data/customers.csv` and `data/orders.csv`. A small Python
job, `etl/pipeline.py`, cleans them and loads them into PostgreSQL, where the finance team's reports
read them. The exports haven't changed format; they have always been a bit messy.

What it loads has to be right:

- one customer per email address, whatever the capitalisation or spacing,
- no orders for customers we don't have,
- amounts stored in cents, timestamps in UTC.

Some rows can't be loaded as they are. Decide what the job should do with them, and say why in
`NOTES.md`. Finance would rather hear about a dropped row than find it missing.

## Working here

- `python -m etl.pipeline` runs the job against the sandbox's PostgreSQL.
- `psql "$DATABASE_URL"` opens the database; `db/schema.sql` is the schema.
- `pytest` (also in the **Tests** tab) runs the tests. They load the same files into a schema of
  their own, so your runs don't change their results.
- `tests/` and `data/` are read-only. Add your own tests in a new file.
- AI agents are welcome in the terminal. Your conversation with the agent is part of what the
  reviewers read.
