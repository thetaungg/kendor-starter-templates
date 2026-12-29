# The search shows the wrong orders

Fernhill Garden sells garden supplies online. The support team keeps this page open all day: a customer
calls, they search, they open the order. Nora leads the team. Her message:

> I type "lantern" and get orders with no lantern in them. If I type slowly it's fine. Yesterday the page
> just went empty, twice, and I had to reload. And Sam can't use a mouse at the moment, so he can't open
> an order at all. Could you also make it so I can send him a link to what I'm looking at?

You have **60 minutes**.

## What we need

1. **The list always matches what's in the search box and the filter**, on a slow connection too.
2. **It says what's going on**: loading, nothing found, or something went wrong and how to try again.
3. **It works with a keyboard and a screen reader.**
4. **A link opens the same search**: keep the search, the status and the page in the URL.
5. **Write down** in [`NOTES.md`](NOTES.md) what was wrong and what you'd do next.

You may not finish. Do the most important things well, and say what you left.

## Working here

- The **preview** is the page. Its API is slow on purpose, and slower for short searches. Search for
  `fail` to get an error from it.
- The **Tests** tab plays a slow and a broken API against the page. Some tests fail today.
- `src/` is yours: split it, add files, change the styles. A library is fine if you can say why.

The tests find things the way a person would. They expect:

- a search box named "Search orders", a "Status" select, and "Previous" and "Next" buttons
- a button named after each order number, which opens the details under a heading like "Order FG-1001"
- an element with `role="alert"` when loading fails, and a "Try again" button
- the words "No orders" when nothing matches
- `q`, `status` and `page` in the URL

```
src/OrdersPage.tsx    the page
src/api.ts            the call to the API
server/api.ts         the API (read-only)
```
