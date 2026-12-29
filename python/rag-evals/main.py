"""The bot's API, and the page in the preview."""

from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

import rag

app = FastAPI(title="Northwind Bikes help bot")

PAGE = Path(__file__).parent / "static" / "index.html"


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=500)


# A dependency, so the tests can swap in a fake model.
def get_model():
    return rag.ask_model


@app.get("/", include_in_schema=False)
def page() -> FileResponse:
    return FileResponse(PAGE)


@app.get("/api/search")
def search(q: str) -> list[dict]:
    return rag.search(q)


@app.post("/api/ask")
def ask(body: Question, model=Depends(get_model)) -> dict:
    try:
        return rag.answer(body.question, model)
    except Exception as error:
        raise HTTPException(status_code=502, detail=f"The model didn't answer: {error}") from error
