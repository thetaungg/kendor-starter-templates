"""The API behind the orders page, and the page itself."""

import os
import time
from datetime import date
from pathlib import Path

import psycopg
from fastapi import FastAPI, Query
from fastapi.responses import FileResponse

from orders import list_orders

app = FastAPI(title="Marlow Foods orders")

PAGE = Path(__file__).parent / "static" / "index.html"


class CountingConnection:
    """Passes queries on and counts them, for the numbers on the page."""

    def __init__(self, conn: psycopg.Connection):
        self.conn = conn
        self.queries = 0

    def execute(self, *args, **kwargs):
        self.queries += 1

        return self.conn.execute(*args, **kwargs)


@app.get("/", include_in_schema=False)
def page() -> FileResponse:
    return FileResponse(PAGE)


@app.get("/api/orders")
def orders(page: int = Query(1, ge=1), email: str | None = None, day: date | None = None) -> dict:
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        counting = CountingConnection(conn)
        started = time.perf_counter()
        found = list_orders(counting, page=page, email=email, day=day)
        took = time.perf_counter() - started

    return {"orders": found, "took_ms": round(took * 1000), "queries": counting.queries}
