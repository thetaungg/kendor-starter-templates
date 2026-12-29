# Webhooks

We send a `POST` with a JSON body to the address you gave us when one of your shipments changes.

## Checking that it's us

Every request has a `Parcelry-Signature` header: `sha256=` and the HMAC-SHA256 of the **exact body you
received**, in hex, with your webhook secret as the key. Compute it over the raw body before you parse it.

## Answering

Answer with any `2xx` status within 5 seconds. **Anything else counts as not delivered**, redirects
included: we don't follow them.

## Retries

We try a delivery up to **8 times** in about a day, waiting longer after each try. We stop early only when
you answer `410 Gone`.

The same event can arrive more than once. Use its `id` to skip the ones you've handled.
