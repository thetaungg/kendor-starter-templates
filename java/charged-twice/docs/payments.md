# The payment API

`pay` takes a key, an amount and a card. The key is made by the app and can be any unique text.

- **One key is one payment.** If a key comes back with the same amount and card, we don't charge again. We send
  the first answer again, even days later.
- **The same key with another amount** is refused (`KeyReused`).
- **A declined payment** (`CardDeclined`) is final for its key. The customer can pay again with a new key.
  Banks block customers whose card is tried over and over, so don't retry a declined card by yourself.
- **No answer** (`IOException`) means you don't know. We may have charged the customer, or never heard from you.
  It's safe to ask again with the same key.
