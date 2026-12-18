"""Paperleaf's ticket triage. The preview shows the new tickets; /docs lists every route."""

from html import escape

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

import triage

app = FastAPI(title="Paperleaf · ticket triage")


class Ticket(BaseModel):
    subject: str = Field(min_length=1, max_length=300)
    body: str = Field(min_length=1, max_length=20000)
    # free | starter | business | enterprise, when the caller knows the customer.
    plan: str | None = None


# A dependency, so the tests can swap in a fake model and run without a key.
def get_model():
    return triage.ask_model


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/triage")
def triage_text(body: Ticket, ask=Depends(get_model)) -> dict:
    return triage.triage_ticket({"subject": body.subject, "body": body.body, "plan": body.plan}, ask)


@app.get("/api/tickets")
def list_tickets(status: str = "new") -> list[dict]:
    query = """
        SELECT t.id, t.subject, t.body, t.channel, t.created_at, c.company, c.plan, c.country
        FROM tickets t JOIN customers c ON c.id = t.customer_id
        WHERE t.status = %s
        ORDER BY t.created_at
    """

    with triage.connect() as conn:
        rows = conn.execute(query, (status,)).fetchall()

    tickets = []

    for row in rows:
        tickets.append({
            "id": row[0],
            "subject": row[1],
            "body": row[2],
            "channel": row[3],
            "created_at": row[4].isoformat(),
            "company": row[5],
            "plan": row[6],
            "country": row[7],
        })

    return tickets


@app.post("/api/tickets/{ticket_id}/triage")
def triage_stored(ticket_id: int, ask=Depends(get_model)) -> dict:
    with triage.connect() as conn:
        query = """
            SELECT t.subject, t.body, c.plan
            FROM tickets t JOIN customers c ON c.id = t.customer_id
            WHERE t.id = %s
        """
        row = conn.execute(query, (ticket_id,)).fetchone()

        if row is None:
            raise HTTPException(status_code=404, detail="no such ticket")

        # Only the labels and a short reason are stored: never the prompt or the ticket text again.
        result = triage.triage_ticket({"subject": row[0], "body": row[1], "plan": row[2]}, ask)

        conn.execute(
            """
            INSERT INTO triage_results (ticket_id, category, priority, team, reason, model)
            VALUES (%s, %s, %s, %s, %s, %s)
            ON CONFLICT (ticket_id) DO UPDATE SET category = EXCLUDED.category,
                priority = EXCLUDED.priority, team = EXCLUDED.team, reason = EXCLUDED.reason,
                model = EXCLUDED.model, created_at = now()
            """,
            (ticket_id, result["category"], result["priority"], result["team"], result["reason"], triage.MODEL),
        )

    return result


@app.get("/", response_class=HTMLResponse)
def queue() -> str:
    query = """
        SELECT t.id, t.subject, c.company, c.plan, r.category, r.priority, r.team
        FROM tickets t
        JOIN customers c ON c.id = t.customer_id
        LEFT JOIN triage_results r ON r.ticket_id = t.id
        WHERE t.status = 'new'
        ORDER BY t.created_at
    """

    with triage.connect() as conn:
        rows = conn.execute(query).fetchall()

    lines = []

    for row in rows:
        cells = ""

        for value in row:
            cells += f"<td>{escape(str(value or ''))}</td>"

        button = f"<button onclick=\"run({row[0]}, this)\">Triage</button>"
        lines.append(f"<tr>{cells}<td>{button}</td></tr>")

    return PAGE.replace("{rows}", "\n".join(lines))


PAGE = """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Paperleaf · new tickets</title>
<style>
  body { font: 14px system-ui, sans-serif; margin: 24px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #ddd; }
</style>
</head>
<body>
<h1>New tickets</h1>
<table>
<tr><th>#</th><th>Subject</th><th>Company</th><th>Plan</th><th>Category</th><th>Priority</th><th>Team</th><th></th></tr>
{rows}
</table>
<script>
async function run(id, button) {
  button.disabled = true;
  const res = await fetch(`/api/tickets/${id}/triage`, { method: "POST" });

  if (!res.ok) {
    button.textContent = "Failed";
    return;
  }

  location.reload();
}
</script>
</body>
</html>
"""
