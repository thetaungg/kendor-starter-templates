# Roll out AI triage for Paperleaf's support team

Paperleaf makes invoicing software for small businesses across Europe. Their support team of nine
gets about 6,000 tickets a month, in six languages, and sorts every one by hand before anyone can
answer it. You're the engineer on their account, and today is your first working session with them.

Ines runs support at Paperleaf. Her message, as she sent it:

> We'd like a model to sort our tickets: what kind of problem it is, how urgent, and which queue it
> goes to. My team spends the first hour of every day on this. I need to show my boss it works on
> our tickets, not on a demo, before we switch anything on.

Watch your **Inbox**: Ines and others may write to you while you work, and you can reply to them
there.

## What you have

- **Paperleaf's ticket history** in PostgreSQL: `customers`, and `tickets` with about 200 closed
  tickets labelled by their agents (`agent_category`, `agent_priority`) and about 40 new ones nobody
  has triaged yet. Run `psql` in a terminal to look around. The tables are in `db/`.
- **Their triage rules**, `data/triage-guide.md`: the categories, priorities and queues.
- **A first attempt** by one of their engineers in `triage.py`, served by `main.py`. The preview
  lists the new tickets with a Triage button; `/docs` lists every route.
- **A small eval**: `evals/cases.jsonl` holds 8 tickets Ines's team checked by hand, and
  `python eval.py` prints how often triage agrees with them.

## What Ines needs

1. Triage she can trust on her tickets: category, priority and queue, using the rules in the guide.
2. Evidence: an eval she can rerun, a number, and the cases where it goes wrong.
3. A short note she can take to her boss.

## Model calls

- The Anthropic client needs no setup: Kendor sets `ANTHROPIC_API_KEY` and `ANTHROPIC_BASE_URL`.
  They're tokens for this sandbox, and the calls run on the organisation's keys.
- Without model access the app still starts, and triage returns an error.

## Test it

```bash
pytest
```

Or click **Run tests** in the Tests view. The tests use a fake model, so they need no key.

## Before you finish

Write the note to Ines in [`HANDOFF.md`](HANDOFF.md): what works, how well and how you know, what
goes to the model, what it costs, and what you'd do before switching it on. Ines isn't technical.
