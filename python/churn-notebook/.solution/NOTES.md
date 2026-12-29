# Reference approach

`churn.ipynb` here is one good answer, with its results. The numbers to know:

| | January | February | March | April |
|---|---|---|---|---|
| Dashboard | 3.2% | 2.6% | 14.7% | 6.0% |
| Finance's definition | 3.3% | 2.9% | 5.5% | 4.7% |

Of the 483 rows that ended in March, 178 are there twice, 113 are customers who moved to an annual plan, 27 are
test accounts and 165 are customers who left. The real rise is in Spain and Portugal, where every failure at the
new processor is `authentication_required`.

A few tenths either way is fine: people treat the first day of the month differently. Ask how they chose.

## What to look for

- Did they read `data/about.md` and check the data before drawing a chart?
- Do they stop at "the dashboard is wrong"? Half the answer is that something real is happening too.
- Did they compare countries before and after 10 March, or only notice that both happened in March?
- Can Ines use the summary? A number, a cause, one thing to do, and what they aren't sure of.

## Good questions to ask

- Marketing says it's the annual plan. What do you tell them?
- How would you check that moving back to Cardline worked, and when would you know?
- April's dashboard says 6.0%. Would you tell Ines it's getting better?
