# The checkout tests are flaky

Kestrel Supply sells outdoor gear online. Priya, who leads QA, started a Playwright suite for the
shop before she went on leave. It never made it into CI: it fails about half the time, and nobody
trusts it. You're taking it over.

You have **45 minutes**. The shop itself is not yours to change: you test it.

## What we need

1. **The catalog tests fail on and off.** Make them reliable, and write down why they failed in
   [`NOTES.md`](NOTES.md). Our rule for CI is no retries: a flaky test gets fixed, not re-run.
2. **Support says customers who use a coupon are charged full price.** Priya's coupon test passes.
   Find out why it didn't catch this, make the suite catch it, and write the bug up for the shop team
   in `NOTES.md` (steps, expected, actual). The fix is theirs, not yours.
3. **Nothing covers checkout.** Add the tests you'd want before we change anything there: quantities,
   removing items, and shipping ($4.99, free from $50 after discounts).

You won't cover everything. Pick what matters most and say what you'd add next.

## Working here

- The **preview** is the shop. Coupon `SAVE10` takes 10% off.
- `npm run e2e` runs your suite against the preview (`npx playwright test --ui` works too, and
  `npx playwright show-trace` for a failed run's trace in `test-results/`).
- The **Tests** tab runs your suite on a fresh copy of the shop, then against a few broken builds of
  it: a good suite fails on each one. It doesn't grade you; a reviewer reads your tests and notes.
- Chromium is already installed; you don't need `npx playwright install`.

```
tests/        Priya's suite: yours now
server/       the shop's API (read-only)
public/       the shop's pages (read-only)
checks/       what the Tests tab runs (read-only)
NOTES.md      your notes and the bug report
```
