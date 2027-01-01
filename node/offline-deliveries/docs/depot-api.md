# The depot's API

`getRound()` returns today's stops. `deliveredAt` is filled in for the ones we know are delivered.

`reportDelivery({ id, stopId, deliveredAt })` tells us a parcel was handed over. We text the customer right away.

- **`id`** is made by the app, one for each delivery. If we get the same `id` again, we ignore it and answer as if
  it were new. Another `id` for the same stop is another delivery, and the customer gets another text.
- **`deliveredAt`** is when the driver was at the door. Customers and insurers see this time, so it has to be right.
- **`NoSignal`** means no answer came back. We may have your delivery, or not.
- **`Refused`** means we have it and won't take it, for the reason in the message. Sending it again won't help: the
  driver has to know, and bring the parcel back.
