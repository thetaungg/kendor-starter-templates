# Why did churn go up in March?

Bandlet is an app for practising an instrument, paid by subscription. The dashboard says churn went
from 3% to 15% in March. Ines, who runs the company, has a board meeting tomorrow. Her message:

> Is this real? The marketing team says it's the annual plan, support says it's the app update, and I can't
> stand in front of the board with two opinions. I need to know how bad it is, why, and what we do first.

You have **60 minutes**.

## What we need, in [`churn.ipynb`](churn.ipynb)

1. **How bad is it?** The churn rate for January to April that you'd put in front of the board, next to the
   dashboard's, and where the difference comes from.
2. **What's behind the real part?** Show it. Say what you ruled out, too.
3. **What do we do first?** One recommendation, with a rough number in euros on it.
4. **A summary at the top** that Ines can read in a minute, with one chart. She won't read the code.

## Working here

- The **preview** is JupyterLab. `churn.ipynb` starts with the dashboard's number. You can work in it or in
  the editor.
- `data/about.md` describes the files, how we define churn, and what changed lately. Read it first.
- `connect()` opens DuckDB with the three files as tables. pandas and matplotlib are installed.
- The **Tests** tab runs your notebook from top to bottom in a clean kernel. It doesn't judge the answer: a
  person reads it.

```
churn.ipynb           your answer
analysis/churn.py     the tables, and the dashboard's query
data/                 the exports (read-only)
```
