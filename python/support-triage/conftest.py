"""A fake model for the tests, so they make no model calls and need no key."""

import json
import os

import psycopg
import pytest


class FakeModel:
    """Answers like a model would, and remembers what it was asked."""

    def __init__(self, reply: dict):
        self.reply = reply
        self.calls = []

    def __call__(self, system: str, user: str) -> str:
        self.calls.append({"system": system, "user": user})

        return json.dumps(self.reply)


def database_ready() -> bool:
    url = os.environ.get("DATABASE_URL")

    if not url:
        return False

    try:
        with psycopg.connect(url, connect_timeout=3) as conn:
            conn.execute("SELECT 1 FROM tickets LIMIT 1")
    except psycopg.Error:
        return False

    return True


needs_database = pytest.mark.skipif(not database_ready(), reason="the Postgres in this sandbox isn't up")
