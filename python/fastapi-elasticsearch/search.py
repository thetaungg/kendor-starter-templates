"""The Elasticsearch connection and the articles index."""

import os

from elasticsearch import Elasticsearch

# ELASTICSEARCH_URL points at the Elasticsearch running in this sandbox.
es = Elasticsearch(os.environ["ELASTICSEARCH_URL"])

# The tests set their own index, so the articles you add don't change their results.
INDEX = os.environ.get("ARTICLES_INDEX", "articles")

MAPPINGS = {
    "properties": {
        "title": {"type": "text"},
        "body": {"type": "text"},
        "tags": {"type": "keyword"},
        "published": {"type": "date"},
    }
}

ARTICLES = [
    {
        "id": "postgres-indexes",
        "title": "Choosing indexes in PostgreSQL",
        "body": "B-tree indexes speed up equality and range queries on large tables.",
        "tags": ["databases", "performance"],
        "published": "2026-03-02",
    },
    {
        "id": "kafka-consumers",
        "title": "Scaling Kafka consumers",
        "body": "Partitions decide how many consumers in a group can read in parallel.",
        "tags": ["streaming"],
        "published": "2026-05-18",
    },
    {
        "id": "python-async",
        "title": "Async Python without the pain",
        "body": "asyncio runs many network calls at once on a single thread.",
        "tags": ["python", "performance"],
        "published": "2026-01-11",
    },
    {
        "id": "search-relevance",
        "title": "Tuning search relevance",
        "body": "Boost the title field so matches there rank above matches in the body.",
        "tags": ["search"],
        "published": "2026-06-30",
    },
    {
        "id": "cache-invalidation",
        "title": "Cache invalidation strategies",
        "body": "Expire keys on write, so readers of a PostgreSQL replica never see stale data.",
        "tags": ["performance"],
        "published": "2026-04-07",
    },
]


def create_index(index: str = INDEX) -> None:
    """Creates the index with its mappings, unless it exists already."""
    if es.indices.exists(index=index):
        return

    es.indices.create(index=index, mappings=MAPPINGS)


def add_articles(index: str = INDEX) -> None:
    for article in ARTICLES:
        document = {key: value for key, value in article.items() if key != "id"}
        es.index(index=index, id=article["id"], document=document)

    # Searchable straight away, not after the next refresh.
    es.indices.refresh(index=index)
