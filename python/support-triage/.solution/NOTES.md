# Reference approach

`triage.py` is what a strong candidate lands on in an hour: personal data masked before the call,
the ticket fenced in `<ticket>` tags and treated as data (the prompt-injection ticket #4214), the
guide's rules in the prompt, the reply checked against the allowed labels (anything else goes to a
person), the enterprise rule applied in code from `customers.plan`, privacy always routed to people,
and token usage counted for the cost estimate.

`eval.py` scores against hand-checked cases (`evals/cases.jsonl`: 25 history tickets with the agents'
mistakes corrected, plus the tricky new ones) and, separately, against the agents' noisy labels. It
prints misses and what the run cost. `evals/new-tickets-gold.jsonl` has the expected labels for all 42
new tickets.

`main.py` passes the customer's plan to triage and stores only the labels and a one-line reason.

The observations in `HANDOFF.md` show the shape of a good note; they weren't measured against a live model.
