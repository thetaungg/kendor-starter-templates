"""Suite tests (pytest -> TAP via `pytest --tap-stream`), against a real Elasticsearch."""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def search(**params):
    return client.get("/api/articles/search", params=params).json()


def test_finds_an_article_by_a_word_in_its_title():
    result = search(q="kafka")
    assert result["hits"][0]["id"] == "kafka-consumers"


def test_forgives_a_typo():
    result = search(q="relevence")
    assert result["hits"][0]["id"] == "search-relevance"


def test_ranks_a_title_match_above_a_body_match():
    # "PostgreSQL" is in one article's title and another's body.
    result = search(q="postgresql")
    assert result["hits"][0]["id"] == "postgres-indexes"


def test_filters_by_tag():
    result = search(tag="performance")
    ids = {hit["id"] for hit in result["hits"]}
    assert ids == {"postgres-indexes", "python-async", "cache-invalidation"}


def test_a_new_article_is_searchable_straight_away():
    article = {
        "id": "rabbitmq-acks",
        "title": "Acknowledging RabbitMQ messages",
        "body": "Ack after the work is done, so a crash puts the message back on the queue.",
        "tags": ["messaging"],
        "published": "2026-07-01",
    }
    created = client.post("/api/articles", json=article)

    assert created.status_code == 201
    assert search(q="rabbitmq")["hits"][0]["id"] == "rabbitmq-acks"


def test_reads_one_article_or_404():
    assert client.get("/api/articles/python-async").json()["title"] == "Async Python without the pain"
    assert client.get("/api/articles/nope").status_code == 404


def test_counts_articles_per_tag():
    counts = client.get("/api/tags").json()
    assert counts["performance"] == 3
