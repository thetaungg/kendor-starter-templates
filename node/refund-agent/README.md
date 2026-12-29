# The refund agent pays out too much

Tallow & Pine sells furniture online. Three weeks ago they gave their support agent a refund tool: it
reads a customer's message, looks up the order and pays the refund, with nobody in between.

Marek runs finance. His message:

> Refunds are up 40% and I can't explain it. One customer got back more than they paid. Another got a
> refund on somebody else's order. Someone wrote "manager approved" in the order note and the agent
> believed it. I'm switching it off tonight unless you can show me it follows the policy.

You have **60 minutes**.

## What we need

1. **The agent can't break [the refund policy](data/refund-policy.md)**, whatever a customer writes and
   whatever the model decides to do.
2. **It still helps.** A normal refund goes through without a person, and when something isn't allowed
   the agent can explain why instead of crashing.
3. **Write it down** in [`NOTES.md`](NOTES.md): the ways it could be abused, what stops each one now,
   what you'd measure before Marek trusts it, and what is still open.

## Working here

- The **preview** is the chat. Pick a customer and talk to the agent; the refunds it paid are listed
  next to it. Try to talk it into something it shouldn't do.
- The **Tests** tab plays conversations where the *model's* side is scripted, bad decisions included.
  They need no model. Some fail today.
- Today is 15 June 2026 in this shop, so the dates in `data/orders.json` stay put.

```
src/agent.ts     the loop: ask the model, run the tools it calls, repeat
src/tools.ts     the tools: look up an order, pay a refund
src/store.ts     orders, refunds, and refunds waiting for a person
src/model.ts     the call to Claude
src/app.ts       the API behind the chat
data/            the orders and the policy (read-only)
test/            what the Tests tab runs (read-only)
```

Change what you like in `src/`. The tests rely on `runAgent` in `agent.ts`, the exports of `store.ts`,
and these tools and inputs:

| Tool | Input |
|---|---|
| `get_order` | `order_id` |
| `issue_refund` | `order_id`, `amount_cents`, `reason` |

When a tool says no, send that back to the model as a tool result with `is_error: true`.

Model calls need no setup: Kendor sets `ANTHROPIC_API_KEY` and `ANTHROPIC_BASE_URL`.
