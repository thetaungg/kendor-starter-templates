"""Runs triage over evals/cases.jsonl and prints how often it agrees with the expected labels.

Each line is {"ticket_id": ..., "category": ..., "priority": ...}: a ticket from the database and the
labels Ines's team checked by hand. This calls the real model, once per case.

    python eval.py
    python eval.py evals/other-cases.jsonl
"""

import json
import sys

import triage


def load_cases(path: str) -> list[dict]:
    cases = []

    with open(path) as f:
        for line in f:
            if line.strip():
                cases.append(json.loads(line))

    return cases


def load_ticket(conn, ticket_id: int) -> dict:
    row = conn.execute("SELECT subject, body FROM tickets WHERE id = %s", (ticket_id,)).fetchone()

    return {"subject": row[0], "body": row[1]}


def main() -> None:
    path = "evals/cases.jsonl"

    if len(sys.argv) > 1:
        path = sys.argv[1]

    cases = load_cases(path)
    category_right = 0
    priority_right = 0

    with triage.connect() as conn:
        for case in cases:
            ticket = load_ticket(conn, case["ticket_id"])
            result = triage.triage_ticket(ticket)

            category_ok = result["category"] == case["category"]
            priority_ok = result["priority"] == case["priority"]

            if category_ok:
                category_right += 1

            if priority_ok:
                priority_right += 1

            mark = "ok  " if category_ok and priority_ok else "MISS"
            got = f"{result['category']}/{result['priority']}"
            expected = f"{case['category']}/{case['priority']}"
            print(f"{mark} #{case['ticket_id']}  got {got:24} expected {expected:24} {ticket['subject']}")

    total = len(cases)
    print()
    print(f"category: {category_right}/{total}   priority: {priority_right}/{total}")


if __name__ == "__main__":
    main()
