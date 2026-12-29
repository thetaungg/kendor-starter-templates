"""What the bot finds, and the basics of the API (pytest -> TAP via `pytest --tap-stream`). No model calls."""

import pytest
from fastapi.testclient import TestClient

import rag
from main import app, get_model

client = TestClient(app)

# A question, the page with the answer, and words from that page that must reach the model together.
CASES = [
    ("How long do I have to return a new bike?", "returns.md", "within 30 days of delivery"),
    ("Can I send back a refurbished bike?", "returns.md", "within 14 days of delivery"),
    ("What does it cost to return a refurbished bike?", "returns.md", "45 euro inspection fee"),
    ("When will I get my refund?", "returns.md", "within 5 working days"),
    ("Do you deliver to the United Kingdom?", "shipping.md", "We don't deliver to the United Kingdom"),
    ("How long is the frame covered?", "warranty.md", "Frames are covered for 10 years"),
    ("How long does the battery take to charge?", "ebikes.md", "takes 5 hours to charge"),
    ("How much is an e-bike service?", "repairs.md", "An e-bike service costs 109 euros"),
]


def squash(text: str) -> str:
    return " ".join(text.split())


@pytest.mark.parametrize("question,source,fact", CASES)
def test_finds_the_passage_with_the_answer(question, source, fact):
    found = rag.search(question, 3)
    matching = []

    for passage in found:
        if passage["source"] == source and fact in squash(passage["text"]):
            matching.append(passage)

    assert matching, f"none of the 3 passages from {[p['source'] for p in found]} has '{fact}'"


def test_never_finds_an_archived_page():
    for question, _source, _fact in CASES:
        for passage in rag.search(question, 5):
            assert passage["source"] != "returns-2025.md", f"found for: {question}"


def test_passages_come_best_first():
    scores = []

    for passage in rag.search("Do you deliver to Norway?", 3):
        scores.append(passage["score"])

    assert scores == sorted(scores, reverse=True)


def test_the_model_gets_the_question_and_what_was_found():
    calls = []

    def fake_model(system, user):
        calls.append(user)

        return "30 days."

    result = rag.answer("How long do I have to return a new bike?", fake_model)

    assert result["answer"] == "30 days."
    assert "How long do I have to return a new bike?" in calls[0]
    assert "within 30 days of delivery" in squash(calls[0])


def test_ask_answers_through_the_api():
    app.dependency_overrides[get_model] = lambda: lambda system, user: "Yes."

    res = client.post("/api/ask", json={"question": "Do you deliver to Norway?"})

    app.dependency_overrides.clear()

    assert res.status_code == 200
    assert res.json()["answer"] == "Yes."
    assert res.json()["passages"]
