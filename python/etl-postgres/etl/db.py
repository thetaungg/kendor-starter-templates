import os

from sqlalchemy import Engine, create_engine


def database_url() -> str:
    # Kendor sets the DB_* variables for the sandbox's PostgreSQL.
    host = os.environ.get("DB_HOST", "127.0.0.1")
    port = os.environ.get("DB_PORT", "5432")
    name = os.environ.get("DB_DATABASE", "app")
    user = os.environ.get("DB_USERNAME", "kendor")
    password = os.environ.get("DB_PASSWORD", "")

    return f"postgresql+psycopg://{user}:{password}@{host}:{port}/{name}"


def make_engine(schema: str | None = None) -> Engine:
    options = {}

    if schema:
        options["options"] = f"-csearch_path={schema}"

    return create_engine(database_url(), connect_args=options)
