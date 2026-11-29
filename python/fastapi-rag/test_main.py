"""Tests for the RAG starter (pytest -> TAP via `pytest --tap-stream`). They use fake models, so they
pass without an API key, and a real pgvector table of their own (see conftest.py)."""

from fastapi.testclient import TestClient

from conftest import fake_embed
from index_docs import index_docs
from main import app, get_answerer, get_embedder
import rag

asked = []


def fake_answer(question, chunks):
    asked.append({"question": question, "chunks": chunks})

    return f"From {chunks[0]['source']}"


app.dependency_overrides[get_embedder] = lambda: fake_embed
app.dependency_overrides[get_answerer] = lambda: fake_answer

client = TestClient(app)


def test_health_returns_ok():
    res = client.get("/api/health")

    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_ask_finds_the_matching_doc():
    question = "How many days do I have to return a bike for a refund?"
    res = client.post("/api/ask", json={"question": question})

    assert res.status_code == 200
    assert res.json()["sources"][0]["source"] == "returns.md"
    assert res.json()["answer"] == "From returns.md"


def test_ask_gives_the_answerer_the_question_and_three_chunks():
    asked.clear()

    client.post("/api/ask", json={"question": "Do you ship to Norway and Switzerland?"})

    assert asked[0]["question"] == "Do you ship to Norway and Switzerland?"
    assert len(asked[0]["chunks"]) == 3
    assert asked[0]["chunks"][0]["source"] == "shipping.md"


def test_ask_rejects_an_empty_question():
    res = client.post("/api/ask", json={"question": ""})

    assert res.status_code == 422


def test_indexing_twice_adds_nothing_new():
    with rag.connect() as conn:
        assert index_docs(conn, rag.TABLE, fake_embed) == 0
