# Review this change, then finish it

La Petite Table's hosts greet guests at the door with this app in their hand. Priya added search and arrivals to it,
then went on holiday. Her change is in the project and hasn't shipped. Claire, who runs the restaurant:

> We tried Priya's version last night and I'm not sure about it. I searched for "Maria" and got other people. At one
> point it said 1 of 1 arrived, but we had eight bookings! And Jonas swears he marked someone as arrived and later the
> tick was gone. I need this for Friday. Oh, and can we undo it when we tap the wrong person? We tap the wrong person a
> lot.

You have **60 minutes**.

## What we need

1. **A review** of Priya's change in [`REVIEW.md`](REVIEW.md): what must be fixed before Friday, what can wait, and why
   it matters to a host. Write it as you would to a teammate.
2. **The fixes** for what can't wait.
3. **Undo for an arrival**, in the list and on the screen. It has to be as careful as marking one.

You may not finish. Do the most important things well, and say what you left.

## Working here

- Start with [`docs/change.md`](docs/change.md), what Priya says it does, and [`docs/change.diff`](docs/change.diff),
  what it changed.
- The **iPhone** builds the app again after an edit, which takes a little while. The bar at the bottom sets the wifi
  and shows how many arrivals really reached the server. On **Weak**, short searches are slow and every other save is
  lost.
- The **Tests** tab checks the list without an iPhone, so it's the faster way to work. Most tests fail today. They
  don't check the screen.
- Everything is yours except the server, the docs and the tests. The tests use `BookingList(api:)` with `load()`,
  `search()`, `markArrived()` and `undoArrived()`, and read `bookings`, `arrivedCount`, `totalCount` and `message`, so
  keep those.
- The tests run on Linux, so keep SwiftUI out of the `Model` folder.

```
App/Bookings/
  BookingsView.swift        the screen
  WifiPanel.swift           the bar at the bottom
  Model/BookingList.swift   the list: loading, searching, arrivals
  Model/Booking.swift       one booking, and how its times are shown
  Model/Server/             the restaurant's server (read-only)
```
