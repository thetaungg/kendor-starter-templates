"""Gives the tests a chunks table of their own, filled with fake embeddings, and removes it after."""

import hashlib
import math
import os
import re
import uuid

os.environ["CHUNKS_TABLE"] = f"chunks_test_{uuid.uuid4().hex}"

import pytest  # noqa: E402
from psycopg import sql  # noqa: E402

import rag  # noqa: E402
from index_docs import index_docs  # noqa: E402

DIMENSIONS = 1536


def fake_embed(texts: list[str]) -> list[list[float]]:
    """Words hashed into buckets: texts that share words land close together, and no model is called."""
    vectors = []

    for text in texts:
        vector = [0.0] * DIMENSIONS

        for word in re.findall(r"[a-z]+", text.lower()):
            bucket = int(hashlib.md5(word.encode()).hexdigest(), 16) % DIMENSIONS
            vector[bucket] += 1.0

        length = math.sqrt(sum(value * value for value in vector)) or 1.0
        vectors.append([value / length for value in vector])

    return vectors


@pytest.fixture(scope="session", autouse=True)
def chunks_table():
    with rag.connect() as conn:
        rag.create_table(conn, rag.TABLE)
        index_docs(conn, rag.TABLE, fake_embed)

    yield

    with rag.connect() as conn:
        conn.execute(sql.SQL("DROP TABLE {}").format(sql.Identifier(rag.TABLE)))
