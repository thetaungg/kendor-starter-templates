# dbt + PostgreSQL

A dbt project on PostgreSQL. Raw CSVs load as seeds, staging models clean them, and a mart totals revenue per customer.

## Run it

```bash
dbt build
```

`dbt seed` already ran during the install. Models live in `models/` (staging, then marts) and their data tests in
`models/schema.yml`. `profiles.yml` sits in the project folder and reads the database settings Kendor provides.

The Tests tab runs `dbt build` plus a few checks on the marts.
