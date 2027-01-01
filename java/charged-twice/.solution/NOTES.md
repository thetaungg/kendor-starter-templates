# Notes

## What was wrong

- Every try made a new key, so the bakery saw every retry as a new payment.
- The button worked while a payment was out, and two taps started two payments.
- The payment lived in the screen. Turning the phone or closing the app forgot it, and the next tap paid again.
- Any error was tried three times, a declined card too.
- "Payment failed" was shown when the truth was "we don't know".

## What I changed, and why

- A payment is saved on the phone with its key before it's sent, and forgotten only once the answer is known. Trying
  again, now or after a restart, always uses the same key.
- The app checks an unfinished payment by itself when it opens. The buns and the card can't change until it's settled,
  because the same key with another amount is refused.
- The checkout lives in a ViewModel, so turning the phone doesn't touch it.
- A declined card is asked once. The next try gets a new key.
- No answer now says so, and the button becomes "Check my payment".

## What I'd do next

- Finish an open payment in the background with WorkManager, so the customer doesn't have to open the app again.
- Ask the bakery for a way to look up a payment by its key without paying.
- Tests for the screen, with the phone turned in the middle of a payment.
