# Handover to Ines

## What works now

- Open the preview: every new ticket has a **Triage** button. It fills in the category, priority and
  queue, with one line saying why.
- Enterprise customers (Hartmann, Rheinwerk, Alpenblick and three others) are always at least
  **high**. Your team did this by hand; it's now a rule in the code, so the model can't forget it.
- Privacy tickets (GDPR requests, someone seeing another company's data) always go to Jonas's
  queue and are marked "a person handles this". The model never decides what happens to them.
- When the model answers something we can't read, the ticket goes to Tier 1 as "needs review"
  instead of guessing.

## How well it works

- I checked 41 tickets by hand: 25 from your history and 16 of the new ones, including the
  awkward ones (a polite enterprise question, a shouting ticket about a logo, a calm "nothing went
  out", a ticket trying to tell the AI what to do).
- Run `python eval.py` to see the numbers again; it lists every ticket it got wrong and why.
- **Your agents' old labels aren't a fair test**: about 1 in 12 is wrong (GDPR requests filed as
  "account", bugs as "how to"). I used them only as a rough check (`python eval.py --agents 50`).
- Where it still goes wrong: priority more than category, mostly "normal" vs "high" on tickets that
  mention a deadline. Very short tickets ("help") can't be triaged by anyone; they go to Tier 1.

## What goes to the model, and what we keep

For Jonas:

1. Sent: the subject and the first 3,000 characters of the body. Card numbers, IBANs, phone numbers,
   email addresses, birth dates and street addresses are masked first. The customer's account
   details (company, contact, plan) are not sent; the plan is used on our side only. Names written
   inside a ticket are still sent.
2. Processor: the model provider, through Kendor's gateway. Region, retention and training use
   depend on our contract with the provider: I haven't confirmed them, and we should before
   switching on.
3. Stored: only the category, priority, queue and a one-line reason per ticket. No prompts, no
   model answers beyond that.
4. GDPR requests: routed to Data protection and marked for a person, always.

The masking is pattern-based: it will miss some addresses written in unusual ways. A ticket in a
format we haven't seen can still carry personal data to the provider.

## What it costs

- About 700 tokens per ticket with a small model: well under a cent each. At 6,000 tickets a month
  that is a few euros, inside the €40 cap (prices assumed; check the current price list).
- One eval run (41 tickets) costs a few cents. Don't run it on the whole history on every change.

## What I'd do before we switch it on

1. Run it for a week **next to** your team: it suggests, agents decide, and we count the changes.
2. Confirm the provider's retention and region with Jonas, and add it to the sub-processor list.
3. Have two agents label 100 more tickets, so the number your boss sees rests on more than 41.
4. Add a "wrong?" button for agents, and send those tickets into the eval.
