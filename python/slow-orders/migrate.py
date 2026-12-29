"""Runs every file in migrations/ that hasn't run yet, in order of name."""

import os
from pathlib import Path

import psycopg

MIGRATIONS_DIR = Path(__file__).parent / "migrations"


def migrate() -> list[str]:
    done = []

    with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
        conn.execute("CREATE TABLE IF NOT EXISTS migrations_done (name text PRIMARY KEY)")

        for path in sorted(MIGRATIONS_DIR.glob("*.sql")):
            if conn.execute("SELECT 1 FROM migrations_done WHERE name = %s", (path.name,)).fetchone():
                continue

            with conn.transaction():
                conn.execute(path.read_text())
                conn.execute("INSERT INTO migrations_done VALUES (%s)", (path.name,))

            done.append(path.name)

        # A new index on an expression has no statistics until this runs.
        if done:
            conn.execute("ANALYZE")

    return done


if __name__ == "__main__":
    print(f"Ran: {', '.join(migrate()) or 'nothing new'}")
