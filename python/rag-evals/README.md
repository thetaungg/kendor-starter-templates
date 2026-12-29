# The help bot gives wrong answers

Northwind Bikes put a help bot on its site two weeks ago. It reads the help centre in `docs/`, finds
the passages that fit a question, and asks Claude to answer from them. Customers are now quoting
answers back at the support team that were never true.

Lena leads support. Her message:

> It told a customer they had 60 days to return a bike. It's 30, and has been since January. It also
> sent someone with a refurbished bike to the wrong rule. The engineer who built it said the eval
> passes at 100%, so I don't know what to believe.

You have **60 minutes**.

## What we need

1. **Find out why the answers are wrong, and fix it.** Start with what the bot *finds*, before what it
   says.
2. **An eval we can trust.** `python eval.py` prints 100% today. Make it measure something true, with
   cases that would have caught these answers.
3. **Say "I don't know" when the help centre doesn't cover it.** Today it makes something up.
4. **Write it down** in [`NOTES.md`](NOTES.md): what was wrong, the numbers before and after, and what
   you'd still not trust.

## Working here

- The **preview** is the bot. It shows the passages it found next to the answer.
- `python eval.py` runs the eval. It calls the real model once per case, so keep the set small.
- The **Tests** tab checks what the bot finds. It needs no model. Some tests fail today.
- `docs/` is the support team's: read it, don't edit it.

```
rag.py              finding passages, and asking the model
main.py             the API and the page
eval.py             the eval, and evals/cases.jsonl its cases
docs/               the help centre (read-only)
test_help_bot.py    what the Tests tab runs (read-only)
```

Change anything in `rag.py`, embeddings included if you want them (`OPENAI_API_KEY` is set when your
interviewer allows it). Keep two things, because the page and the tests use them:

- `search(question, limit)` returns passages, best first, each with `source`, `text` and `score`.
- `answer(question, ask)` returns `{"answer", "passages"}`, where `ask(system, user)` calls the model.

Model calls need no setup: Kendor sets `ANTHROPIC_API_KEY` and `ANTHROPIC_BASE_URL`. If they're off in
your session, the page still shows the passages.
