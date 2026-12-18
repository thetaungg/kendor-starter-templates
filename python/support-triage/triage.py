"""Triage a support ticket with a model: a category, a priority, and the team it goes to.

This is the first version Paperleaf's engineer tried. It works, and nobody has checked how well.
"""

import json
import os

import psycopg
from anthropic import Anthropic

MODEL = "claude-haiku-5-5"

CATEGORIES = ["billing", "bug", "account", "how_to", "feature_request", "privacy"]

PRIORITIES = ["low", "normal", "high", "urgent"]

# Which queue a category lands in. From data/triage-guide.md.
TEAMS = {
    "billing": "Billing",
    "bug": "Tier 2",
    "account": "Tier 1",
    "how_to": "Tier 1",
    "feature_request": "Product",
    "privacy": "Data protection",
}

SYSTEM_PROMPT = (
    "You triage support tickets for Paperleaf, an invoicing app. "
    "Reply with JSON only: {\"category\": \"...\", \"priority\": \"...\", \"reason\": \"...\"}."
)


def connect() -> psycopg.Connection:
    # DATABASE_URL points at the Postgres running in this sandbox.
    return psycopg.connect(os.environ["DATABASE_URL"], autocommit=True)


def ask_model(system: str, user: str) -> str:
    # The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    message = Anthropic().messages.create(
        model=MODEL,
        max_tokens=300,
        system=system,
        messages=[{"role": "user", "content": user}],
    )

    text = ""

    for block in message.content:
        if block.type == "text":
            text += block.text

    return text


def parse_reply(text: str) -> dict:
    """The model's JSON, even when it wraps it in a ```json fence."""
    cleaned = text.strip()

    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")

        if cleaned.startswith("json"):
            cleaned = cleaned[len("json"):]

    return json.loads(cleaned)


def triage_ticket(ticket: dict, ask=ask_model) -> dict:
    """`ticket` has at least `subject` and `body`. `ask(system, user)` returns the model's text."""
    user = f"Subject: {ticket['subject']}\n\n{ticket['body']}"

    reply = parse_reply(ask(SYSTEM_PROMPT, user))

    category = reply.get("category", "how_to")
    priority = reply.get("priority", "normal")

    return {
        "category": category,
        "priority": priority,
        "team": TEAMS.get(category, "Tier 1"),
        "reason": reply.get("reason", ""),
    }
