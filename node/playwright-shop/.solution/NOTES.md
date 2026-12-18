# Notes (reference)

## Why the catalog tests failed

- `adds a product to the cart` slept 500 ms and then read the badge once. Adding to the cart calls the
  stock service, which takes 0.1–1.2 s, so the test raced it. Now it waits for the badge with a
  retrying assertion (`toHaveText`) instead of a fixed sleep.
- `adds two different products` selected `.add-3fa9c1`, a class name generated on every deploy, so it
  broke as soon as the shop restarted. Now it finds the button by role and accessible name inside the
  product's card. It also waited only on the final count, so the two clicks could overlap.

## Bug report for the shop team

**A coupon is shown in the cart but not charged at checkout.**

1. Add the Steel bottle ($32) and the Trail tee ($29) to the cart.
2. In the cart, apply `SAVE10`. The cart shows Discount −$6.10 and Total $54.90.
3. Place the order.

Expected: "You paid $54.90". Actual: "You paid $61.00".

Cause, for the shop team: the page sends an empty body to `POST /api/checkout`, so the order is
priced without the cart's coupon. Either the page sends the coupon, or (better) checkout uses the
coupon already stored on the cart.

The old test only checked the "applied" message, never a price. The suite now checks the cart's
discount line and the amount paid; the checkout case is marked `test.fail` with this report, so it
turns red when the fix lands and someone removes the mark.

## What I'd cover next

- Coupon rules: case, whitespace, applying twice, removing items after applying.
- Quantity limits (0, 11, non-numbers): the API refuses them, but the page doesn't say so.
- Shipping exactly at $50 and just under it after a discount.
- An API-level test for totals, so the pricing rules don't need a browser.
