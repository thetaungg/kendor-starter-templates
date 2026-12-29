from pathlib import Path

import duckdb
import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# DuckDB downloads extensions under $HOME, which is mounted noexec in the sandbox.
EXTENSION_DIR = "/opt/kendor/cache/duckdb"


def connect() -> duckdb.DuckDBPyConnection:
    """DuckDB with a table for each file in data/: customers, subscriptions and payments."""
    con = duckdb.connect(config={"extension_directory": EXTENSION_DIR})

    for name in ["customers", "subscriptions", "payments"]:
        con.execute(f"CREATE TABLE {name} AS SELECT * FROM read_csv('{DATA_DIR / name}.csv')")

    return con


def dashboard_churn(con: duckdb.DuckDBPyConnection) -> pd.DataFrame:
    """The query behind the dashboard."""
    return con.sql(
        """
        WITH months AS (
            SELECT unnest(generate_series(DATE '2026-01-01', DATE '2026-04-01', INTERVAL 1 MONTH))::DATE AS month
        )
        SELECT
            month,
            count(*) FILTER (ended_on >= month AND ended_on < month + INTERVAL 1 MONTH) AS ended,
            count(*) AS running,
            round(100.0 * ended / running, 1) AS churn_percent
        FROM months
        JOIN subscriptions ON started_on < month AND (ended_on IS NULL OR ended_on >= month)
        GROUP BY month
        ORDER BY month
        """
    ).df()
