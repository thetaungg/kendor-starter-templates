"""One connection for the tests, with your migrations applied, that remembers the queries it ran."""

import json
import os

import psycopg
import pytest

from migrate import migrate


class Recorder:
    def __init__(self, conn: psycopg.Connection):
        self.conn = conn
        self.queries = []

    def execute(self, query, params=None, **kwargs):
        self.queries.append((query, params))

        return self.conn.execute(query, params, **kwargs)

    def scanned_whole(self) -> list[str]:
        """The big tables the recorded queries read from start to end."""
        tables = []

        for query, params in list(self.queries):
            plan = self.conn.execute(f"EXPLAIN (FORMAT JSON) {query}", params).fetchone()[0]

            if isinstance(plan, str):
                plan = json.loads(plan)

            waiting = [plan[0]["Plan"]]

            while waiting:
                node = waiting.pop()

                if node["Node Type"] == "Seq Scan":
                    tables.append(node["Relation Name"])

                waiting.extend(node.get("Plans", []))

        return tables


@pytest.fixture(scope="session")
def connection():
    migrate()

    with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
        yield conn


@pytest.fixture
def conn(connection):
    return Recorder(connection)
