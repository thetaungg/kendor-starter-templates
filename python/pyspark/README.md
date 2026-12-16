# PySpark

A PySpark batch job in local mode. It totals completed orders per day and country and writes Parquet.

`jobs/daily_revenue.py` reads `data/orders.csv` and writes to `out/daily_revenue`.

```bash
python -m jobs.daily_revenue
```

`jobs/spark.py` builds the Spark session. Keep its temporary-folder settings: the sandbox's `/tmp` can't
run the native libraries Parquet writes need.

The Tests tab runs `pytest`.
