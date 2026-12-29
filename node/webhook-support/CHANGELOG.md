# Changelog

## 2.14.0 (Thursday 28 May)

- Events are stored as `jsonb`, so support can search inside them.
- Failed deliveries show the customer's status code in the dashboard.

## 2.13.0 (Tuesday 12 May)

- New event: `shipment.returned`.

## 2.12.1 (Monday 4 May)

- We stopped following redirects: a customer's old address sent our secrets to a parked domain.
