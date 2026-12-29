"""The help bot: find the passages that fit a question, then ask Claude to answer from them."""

import re
from pathlib import Path

from anthropic import Anthropic

DOCS_DIR = Path(__file__).parent / "docs"
MODEL = "claude-haiku-5-5"

CHUNK_SIZE = 200
PASSAGES = 3

SYSTEM_PROMPT = "You are the friendly help bot of Northwind Bikes. Always give the customer a helpful answer."


def load_passages() -> list[dict]:
    """Every help page, cut into passages."""
    passages = []

    for path in sorted(DOCS_DIR.glob("*.md")):
        text = " ".join(path.read_text().split())

        for start in range(0, len(text), CHUNK_SIZE):
            passages.append({"source": path.name, "text": text[start : start + CHUNK_SIZE]})

    return passages


def words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def score(question: str, text: str) -> float:
    """How many of the passage's words are in the question."""
    asked = set(words(question))
    total = 0

    for word in words(text):
        if word in asked:
            total += 1

    return total


def search(question: str, limit: int = PASSAGES) -> list[dict]:
    """The passages that fit the question, best first."""
    found = []

    for passage in load_passages():
        found.append({**passage, "score": score(question, passage["text"])})

    found.sort(key=lambda passage: passage["score"], reverse=True)

    return found[:limit]


def ask_model(system: str, user: str) -> str:
    # The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    message = Anthropic().messages.create(
        model=MODEL,
        max_tokens=400,
        system=system,
        messages=[{"role": "user", "content": user}],
    )

    text = ""

    for block in message.content:
        if block.type == "text":
            text += block.text

    return text


def answer(question: str, ask=ask_model) -> dict:
    passages = search(question)
    context = ""

    for passage in passages:
        context += passage["text"] + "\n\n"

    reply = ask(SYSTEM_PROMPT, f"{context}Question: {question}")

    return {"answer": reply, "passages": passages}
