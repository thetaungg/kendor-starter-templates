"""Retrieval: split the docs, embed them with OpenAI, store and search them in pgvector, answer with Claude."""

import os
from pathlib import Path

import numpy as np
import psycopg
from anthropic import Anthropic
from openai import OpenAI
from pgvector.psycopg import register_vector
from psycopg import sql

DOCS_DIR = Path(__file__).parent / "docs"
EMBEDDING_MODEL = "text-embedding-3-small"
ANSWER_MODEL = "claude-haiku-5-5"

# The tests set their own table, so their rows never mix with yours.
TABLE = os.environ.get("CHUNKS_TABLE", "chunks")

SYSTEM_PROMPT = (
    "You answer customer questions for Northwind Bikes using only the context you are given. "
    "Cite each fact with its source in square brackets, like [returns.md]. "
    "If the context doesn't contain the answer, say you don't know."
)


def connect() -> psycopg.Connection:
    # DATABASE_URL points at the Postgres running in this sandbox.
    conn = psycopg.connect(os.environ["DATABASE_URL"], autocommit=True)
    register_vector(conn)

    return conn


def split_docs() -> list[dict]:
    """One chunk per paragraph, headings left out."""
    chunks = []

    for path in sorted(DOCS_DIR.glob("*.md")):
        position = 0

        for paragraph in path.read_text().split("\n\n"):
            text = " ".join(paragraph.split())

            if not text or text.startswith("#"):
                continue

            chunks.append({"source": path.name, "position": position, "content": text})
            position += 1

    return chunks


def embed(texts: list[str]) -> list[list[float]]:
    # The client reads OPENAI_BASE_URL and OPENAI_API_KEY, which Kendor sets.
    response = OpenAI().embeddings.create(model=EMBEDDING_MODEL, input=texts)

    vectors = []

    for item in response.data:
        vectors.append(item.embedding)

    return vectors


def answer(question: str, chunks: list[dict]) -> str:
    context = ""

    for chunk in chunks:
        context += f"[{chunk['source']}]\n{chunk['content']}\n\n"

    # The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    message = Anthropic().messages.create(
        model=ANSWER_MODEL,
        max_tokens=500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": f"Context:\n\n{context}Question: {question}"}],
    )

    text = ""

    for block in message.content:
        if block.type == "text":
            text += block.text

    return text


def create_table(conn: psycopg.Connection, table: str) -> None:
    query = sql.SQL(
        "CREATE TABLE IF NOT EXISTS {} (LIKE chunks INCLUDING ALL)"
    )
    conn.execute(query.format(sql.Identifier(table)))


def indexed_keys(conn: psycopg.Connection, table: str) -> set[tuple[str, int]]:
    query = sql.SQL("SELECT source, position FROM {}").format(sql.Identifier(table))

    keys = set()

    for source, position in conn.execute(query):
        keys.add((source, position))

    return keys


def add_chunks(conn: psycopg.Connection, table: str, chunks: list[dict], vectors: list) -> None:
    query = sql.SQL(
        "INSERT INTO {} (source, position, content, embedding) VALUES (%s, %s, %s, %s)"
    ).format(sql.Identifier(table))

    for chunk, vector in zip(chunks, vectors):
        conn.execute(
            query, (chunk["source"], chunk["position"], chunk["content"], np.array(vector))
        )


def search(conn: psycopg.Connection, table: str, vector: list[float], limit: int) -> list[dict]:
    """The closest chunks by cosine distance (`<=>`), nearest first."""
    query = sql.SQL(
        "SELECT source, content, embedding <=> %s AS distance FROM {} ORDER BY distance LIMIT %s"
    ).format(sql.Identifier(table))

    rows = conn.execute(query, (np.array(vector), limit))

    found = []

    for source, content, distance in rows:
        found.append({"source": source, "content": content, "distance": float(distance)})

    return found
