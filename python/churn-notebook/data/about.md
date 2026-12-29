# The data

Exports from the billing system, taken on 1 May 2026. One row per line, dates in UTC.

**customers.csv**: `customer_id`, `signed_up_on`, `country`, `is_test` (accounts our own team uses).

**subscriptions.csv**: `subscription_id`, `customer_id`, `plan` (`monthly`, `duo` or `annual`), `price_eur`
(per month, or per year for `annual`), `started_on`, `ended_on` (empty while it runs), `end_reason`.

**payments.csv**: tries to charge a renewal, from January 2026: `payment_id`, `customer_id`, `tried_on`,
`amount`, `currency`, `processor`, `status` (`paid` or `failed`), `failure_code`. A renewal is tried three
times. After the third failure the subscription ends.

## What we call churn

A **customer** churns in a month when they have a running subscription on the first day of that month and
none on the first day of the next. The churn rate is those customers, divided by all the customers with a
running subscription on the first day.

Finance agreed on this in 2025. The dashboard is older than that.

## What happened lately

- **3 March:** annual plans launched, with an offer to switch.
- **10 March:** payments for customers in Spain and Portugal moved from Cardline to Payva, for lower fees.
- **March:** the export job crashed once and was started again.
