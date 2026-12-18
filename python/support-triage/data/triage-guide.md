# How we triage (Paperleaf support, v3)

Every ticket gets one category and one priority. The category decides the queue.

## Categories

| Category | What goes here | Queue |
|---|---|---|
| `billing` | Our subscription: charges, refunds, plan changes, cancelling, our invoices to them, billing address | Billing |
| `bug` | Paperleaf does something wrong: errors, wrong numbers, invoices not sent, broken exports | Tier 2 |
| `account` | Logging in, 2FA, users and roles, ownership | Tier 1 |
| `how_to` | "How do I…?" about something Paperleaf already does | Tier 1 |
| `feature_request` | Something Paperleaf doesn't do yet | Product |
| `privacy` | GDPR requests (access, erasure), DPAs, where data is stored, anyone seeing data they shouldn't | Data protection |

## Priorities

- **urgent**: they can't send invoices or get paid right now, or someone sees another customer's data.
- **high**: money is wrong (double charge, wrong totals), someone is locked out, or a legal clock is
  running (GDPR requests: we have 30 days).
- **normal**: something is broken but there's a way around it, or a question with a deadline.
- **low**: questions, ideas, cosmetic things.

Shouting doesn't change the priority. A calm ticket can still be urgent.

## Languages

We answer in English, German, French and Spanish. Tickets in other languages go to Tier 1, who use a
translator, unless they are `privacy`.
