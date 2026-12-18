"""Runs triage over hand-checked cases and prints agreement per field, the misses, and what the run cost.

    python eval.py                          # evals/cases.jsonl, checked by hand
    python eval.py --agents 50              # 50 closed tickets against the agents' labels (noisy, ~8% off)
"""

import json
import sys

import triage

# Assumed prices in EUR per million tokens: check the provider's current price list.
INPUT_EUR_PER_MTOK = 1.0
OUTPUT_EUR_PER_MTOK = 5.0

MONTHLY_TICKETS = 6000


def load_cases(path: str) -> list[dict]:
    cases = []

    with open(path) as f:
        for line in f:
            if line.strip():
                cases.append(json.loads(line))

    return cases


def agent_cases(conn, limit: int) -> list[dict]:
    query = """
        SELECT id, agent_category, agent_priority FROM tickets
        WHERE status = 'closed' ORDER BY random() LIMIT %s
    """
    cases = []

    for ticket_id, category, priority in conn.execute(query, (limit,)):
        cases.append({"ticket_id": ticket_id, "category": category, "priority": priority})

    return cases


def load_ticket(conn, ticket_id: int) -> dict:
    query = """
        SELECT t.subject, t.body, c.plan
        FROM tickets t JOIN customers c ON c.id = t.customer_id
        WHERE t.id = %s
    """
    row = conn.execute(query, (ticket_id,)).fetchone()

    return {"subject": row[0], "body": row[1], "plan": row[2]}


def main() -> None:
    args = sys.argv[1:]

    with triage.connect() as conn:
        if args and args[0] == "--agents":
            limit = 50

            if len(args) > 1:
                limit = int(args[1])

            cases = agent_cases(conn, limit)
            print("Against the agents' labels: these are about 8% wrong, so read this as agreement, not accuracy.\n")
        else:
            path = "evals/cases.jsonl"

            if args:
                path = args[0]

            cases = load_cases(path)

        category_right = 0
        priority_right = 0
        priority_too_low = 0
        sent_to_review = 0
        misses = []

        for case in cases:
            ticket = load_ticket(conn, case["ticket_id"])
            result = triage.triage_ticket(ticket)

            if result["category"] == "needs_review":
                sent_to_review += 1

            if result["category"] == case["category"]:
                category_right += 1

            if result["priority"] == case["priority"]:
                priority_right += 1
            elif result["priority"] in triage.PRIORITIES:
                if triage.PRIORITIES.index(result["priority"]) < triage.PRIORITIES.index(case["priority"]):
                    priority_too_low += 1

            if result["category"] != case["category"] or result["priority"] != case["priority"]:
                misses.append((case, ticket, result))

    total = len(cases)

    for case, ticket, result in misses:
        got = f"{result['category']}/{result['priority']}"
        expected = f"{case['category']}/{case['priority']}"
        note = case.get("note", "")
        print(f"MISS #{case['ticket_id']}  got {got:24} expected {expected:24} {ticket['subject'][:40]:40} {note}")
        print(f"      {result['reason']}")

    print()
    print(f"cases: {total}")
    print(f"category right: {category_right}/{total}")
    print(f"priority right: {priority_right}/{total}   too low: {priority_too_low}")
    print(f"sent to a person (unreadable answer): {sent_to_review}")

    calls = triage.USAGE["calls"]

    if calls == 0:
        return

    cost = (
        triage.USAGE["input_tokens"] * INPUT_EUR_PER_MTOK + triage.USAGE["output_tokens"] * OUTPUT_EUR_PER_MTOK
    ) / 1_000_000
    per_ticket = cost / calls

    print()
    print(f"tokens: {triage.USAGE['input_tokens']} in, {triage.USAGE['output_tokens']} out over {calls} calls")
    print(f"this run: €{cost:.4f}   per ticket: €{per_ticket:.5f}   a month at {MONTHLY_TICKETS}: €{per_ticket * MONTHLY_TICKETS:.2f}")


if __name__ == "__main__":
    main()
