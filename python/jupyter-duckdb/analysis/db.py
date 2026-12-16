from pathlib import Path

import duckdb

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# DuckDB downloads extensions (httpfs, postgres) under $HOME, which is mounted noexec in the sandbox.
EXTENSION_DIR = "/opt/kendor/cache/duckdb"


def connect(path: str = ":memory:") -> duckdb.DuckDBPyConnection:
    con = duckdb.connect(path, config={"extension_directory": EXTENSION_DIR})
    con.execute(f"CREATE VIEW IF NOT EXISTS orders AS SELECT * FROM read_csv_auto('{DATA_DIR / 'orders.csv'}')")

    return con
