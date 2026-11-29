"""Ask questions about the Northwind Bikes help centre. Add routes here."""

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

import rag

app = FastAPI(title="Kendor · FastAPI RAG")


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=500)


# Dependencies, so the tests can swap in fakes and run without model access.
def get_embedder():
    return rag.embed


def get_answerer():
    return rag.answer


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/ask")
def ask(body: Question, embed=Depends(get_embedder), answer=Depends(get_answerer)) -> dict:
    vector = embed([body.question])[0]

    with rag.connect() as conn:
        chunks = rag.search(conn, rag.TABLE, vector, limit=3)

    if not chunks:
        detail = "the docs aren't indexed yet: run python index_docs.py"
        raise HTTPException(status_code=503, detail=detail)

    sources = []

    for chunk in chunks:
        sources.append({"source": chunk["source"], "excerpt": chunk["content"]})

    return {"answer": answer(body.question, chunks), "sources": sources}
