# A customer's webhooks stopped arriving

Parcelry tracks parcels for online shops. When a shipment moves, we send the shop a webhook. You're the
engineer on support today, and this ticket has been open since yesterday:

> **From:** Jonas Lind, Halden Outdoor
> **Subject:** No webhooks since last week
>
> Hi, we haven't had a single shipment update from you since Thursday. Our customers are asking us where
> their parcels are. Your dashboard says everything was *delivered*, and before that a lot of *failed*.
> We did move some things on our side on Monday, but we set up a redirect.
>
> Two other shops I know use you and they're fine. What's going on, and are those updates lost?

You have **45 minutes**.

## What we need

1. **Find out why.** Reproduce it before you change anything. There may be more than one cause.
2. **Fix what's ours.** `docs/webhooks.md` is what we promise customers.
3. **Get Halden the updates they missed.**
4. **Answer Jonas** in [`REPLY.md`](REPLY.md): what happened, what you did, what he has to do. He's a
   developer, he's annoyed, and he'll forward it to his boss.

## Working here

- The **preview** is our delivery dashboard. It can send a test event and retry a delivery.
- **Halden's receiver** runs at `http://localhost:4000`. It's a copy of the code on their side: read
  `customer/receiver.js`, don't edit it. `GET http://localhost:4000/received` lists what they accepted, and
  the terminal of the `halden` service shows what they turned away.
- The **delivery log** is in PostgreSQL: run `psql` in a terminal. The tables are in `db/`.
- The **Requests** tab has two requests saved.
- The **Tests** tab checks what we promise customers. Some tests fail today.

```
src/webhooks.js     signing, sending and retrying
src/app.js          the dashboard's API
docs/webhooks.md    what we promise customers (read-only)
CHANGELOG.md        what we released lately
customer/           Halden's side (read-only)
```
