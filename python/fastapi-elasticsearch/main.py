"""FastAPI search API on Elasticsearch. Add routes here."""

from elasticsearch import NotFoundError
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from search import INDEX, es

app = FastAPI(title="Kendor · FastAPI + Elasticsearch")


class Article(BaseModel):
    id: str
    title: str
    body: str
    tags: list[str] = []
    published: str


@app.get("/api/articles/search")
def search(q: str = "", tag: str | None = None) -> dict:
    """Matches in the title count twice as much as in the body; typos are forgiven."""
    query: dict = {"bool": {}}

    if q:
        query["bool"]["must"] = {
            "multi_match": {"query": q, "fields": ["title^2", "body"], "fuzziness": "AUTO"}
        }

    if tag:
        query["bool"]["filter"] = {"term": {"tags": tag}}

    result = es.search(index=INDEX, query=query, size=10)

    hits = []

    for hit in result["hits"]["hits"]:
        hits.append({"id": hit["_id"], "score": hit["_score"], **hit["_source"]})

    return {"total": result["hits"]["total"]["value"], "hits": hits}


@app.get("/api/articles/{article_id}")
def get_article(article_id: str) -> dict:
    try:
        found = es.get(index=INDEX, id=article_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="article not found")

    return {"id": found["_id"], **found["_source"]}


@app.post("/api/articles", status_code=201)
def add_article(article: Article) -> Article:
    document = article.model_dump(exclude={"id"})

    # wait_for: the article is searchable by the time the reply comes back.
    es.index(index=INDEX, id=article.id, document=document, refresh="wait_for")

    return article


@app.get("/api/tags")
def tags() -> dict[str, int]:
    """How many articles have each tag."""
    result = es.search(index=INDEX, size=0, aggs={"tags": {"terms": {"field": "tags"}}})

    counts = {}

    for bucket in result["aggregations"]["tags"]["buckets"]:
        counts[bucket["key"]] = bucket["doc_count"]

    return counts
