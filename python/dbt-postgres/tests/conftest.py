import os

import psycopg2
import pytest
from dbt.cli.main import dbtRunner


@pytest.fixture(scope="session")
def build():
    result = dbtRunner().invoke(["build", "--quiet"])

    failed = []

    if result.result is not None:
        for node in result.result:
            if node.status not in ("success", "pass"):
                failed.append(f"{node.node.name}: {node.status}")

    return result.success, failed


@pytest.fixture(scope="session")
def db():
    conn = psycopg2.connect(
        host=os.environ.get("DB_HOST", "127.0.0.1"),
        port=os.environ.get("DB_PORT", "5432"),
        dbname=os.environ.get("DB_DATABASE", "app"),
        user=os.environ.get("DB_USERNAME", "kendor"),
        password=os.environ.get("DB_PASSWORD", ""),
    )

    yield conn

    conn.close()
