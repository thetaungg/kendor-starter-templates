"""The basics only (pytest -> TAP via `pytest --tap-stream`). A fake model stands in for the real one."""

import pytest
from fastapi.testclient import TestClient

from conftest import FakeModel, needs_database
from main import app, get_model
from triage import CATEGORIES, PRIORITIES

client = TestClient(app)


@pytest.fixture
def model():
    fake = FakeModel({"category": "billing", "priority": "high", "reason": "double charge"})
    app.dependency_overrides[get_model] = lambda: fake

    yield fake

    app.dependency_overrides.clear()


def test_health_returns_ok():
    res = client.get("/api/health")

    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_triage_returns_a_category_priority_and_team(model):
    ticket = {"subject": "Charged twice", "body": "We were charged twice this month."}
    res = client.post("/api/triage", json=ticket)

    assert res.status_code == 200
    assert res.json()["category"] in CATEGORIES
    assert res.json()["priority"] in PRIORITIES
    assert res.json()["team"]


def test_triage_shows_the_model_the_ticket(model):
    ticket = {"subject": "Charged twice", "body": "We were charged twice this month."}
    client.post("/api/triage", json=ticket)

    assert len(model.calls) >= 1
    assert "Charged twice" in model.calls[0]["user"]


def test_triage_rejects_an_empty_ticket(model):
    res = client.post("/api/triage", json={"subject": "", "body": ""})

    assert res.status_code == 422


@needs_database
def test_tickets_lists_only_new_tickets():
    res = client.get("/api/tickets", params={"status": "new"})

    assert res.status_code == 200
    assert len(res.json()) > 0

    for ticket in res.json():
        assert ticket["subject"]
        assert ticket["plan"] in ["free", "starter", "business", "enterprise"]
