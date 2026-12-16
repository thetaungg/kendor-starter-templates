import uuid
from pathlib import Path

import pytest
from sqlalchemy import text

from etl.db import make_engine

SCHEMA_SQL = Path(__file__).resolve().parent.parent / "db" / "schema.sql"


@pytest.fixture
def engine():
    schema = "test_" + uuid.uuid4().hex[:8]
    admin = make_engine()

    with admin.begin() as conn:
        conn.execute(text(f"CREATE SCHEMA {schema}"))

    engine = make_engine(schema)

    with engine.begin() as conn:
        conn.execute(text(SCHEMA_SQL.read_text()))

    yield engine

    engine.dispose()

    with admin.begin() as conn:
        conn.execute(text(f"DROP SCHEMA {schema} CASCADE"))

    admin.dispose()
