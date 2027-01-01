# I was charged twice

Corner Bakery's customers order cinnamon buns in the app and pick them up in the shop. Ines runs it. She wrote
this morning:

> Third one this week. Mr. Okafor ordered one box on the train, the app said "Payment failed", he tapped again,
> and now his bank shows two payments and we baked two boxes. Another customer only turned her phone sideways!
> And someone's bank blocked her card because we tried it again and again. Please make it stop. I can't keep
> refunding people.

You have **60 minutes**.

## What we need

1. **Nobody pays twice for one order.** Not on a weak connection, not by tapping twice, not by turning the phone,
   and not when Android closes the app halfway.
2. **The app tells the truth.** It shows what's happening and never says something failed when we don't know that.
3. **People can still buy**: after a declined card, after losing the connection, and again when they want more.
4. **Write down** in [`NOTES.md`](NOTES.md) what was wrong and what you'd do next.

You may not finish. Do the most important things well, and say what you left.

## Working here

- The **phone** has the app. **Behind the counter**, at the bottom, sets the connection and shows every order the
  customer was charged for. On **Weak**, the order arrives but every other answer is lost.
- The app doesn't rebuild on save: press **Run app** above the phone after an edit.
- To close the app the way Android does, press Home and run `adb shell am kill com.example.bakery`. To stop it
  in the middle of a payment, use `adb shell am force-stop com.example.bakery`.
- [`docs/payments.md`](docs/payments.md) is what the payment server promises.
- The **Tests** tab checks the payment rules without a phone. Most fail today. They don't check the screen or turning the
  phone, so try those yourself.
- Everything is yours except the server, its docs and the tests. The tests use `Checkout(api, storage, scope)`
  with `pay()`, `setCard()`, `startOver()` and `state`, so keep those. A library is fine if you can say why.

```
app/src/main/java/com/example/bakery/
  Checkout.kt          the payment
  CheckoutScreen.kt    the screen
  MainActivity.kt      puts them together
  Storage.kt           small values kept on the phone
  server/              the bakery's server (read-only)
```
