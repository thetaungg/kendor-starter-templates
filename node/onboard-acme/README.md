# Onboard Acme

Acme sells kitchen equipment to cafés and restaurants from three stores. They signed with us last
week. You're the engineer on their account, and today is your first working session with them.

Dana runs operations at Acme. Her message, as she sent it:

> We want to see the at-risk orders every morning. Right now someone exports a spreadsheet and
> scrolls through it, and things slip. Can you set that up for us?

That's all we have. Watch your **Inbox**: Dana and others may write to you while you work, and you
can reply to them there.

## What you have

- **Acme's orders API**, running at `http://localhost:4000` (in `acme-api/`, read-only: it's
  theirs, not ours). Credentials are in `.env`. Their API docs are below.
- **An old export**, `data/acme-orders-export.csv`, from the spreadsheet Dana's team uses today.
- **An empty app** in `src/server.ts`, shown in the preview. Build what Dana's team will open.

## Acme's API docs

- `POST /v1/auth/token` with `{"client_id", "client_secret"}` returns `{"access_token", "expires_in"}`.
- `GET /v1/orders?limit=50&page_token=…` with `Authorization: Bearer <token>` returns
  `{"data": [...], "meta": {"next_page_token": "…" | null}}`.
- `GET /v1/orders/:id` returns one order.

## Before you finish

Write a short note to Dana in [`HANDOFF.md`](HANDOFF.md): what she can do now, what you assumed,
and what you'd do next. Dana isn't technical.
