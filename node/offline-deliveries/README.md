# The driver's deliveries disappeared

Pigeon Post delivers parcels in the hills, where there's often no signal. Drivers tap **Delivered** at each door.
Lasse, who drives the valley round, left this voice message:

> So I did the whole valley, eleven doors, tapped every one of them. Green ticks everywhere. Then I drive back
> into town, my phone finds its signal, and half of the ticks are gone! The office says those parcels were never
> delivered. And it's not just me: Ama's phone died over lunch and her whole morning was gone. One customer got
> two texts for the same parcel. I'm writing everything down on paper now.

You have **60 minutes**.

## What we need

1. **A delivery is never lost.** Not without signal, and not when the app is closed.
2. **It reaches the depot by itself** once there's signal, once, with the time the driver was at the door.
3. **The driver can see what's going on**: what the depot has, what's still waiting, and what it refused.
4. **Write down** in [`NOTES.md`](NOTES.md) what was wrong and what you'd do next.

You may not finish. Do the most important things well, and say what you left.

## Working here

- The **phone** has the app, and your edits show on it as you save. The grey panel at the bottom sets the signal and
  shows every text the depot sent. On **Patchy**, deliveries arrive but every other answer is lost.
- To close the app for real, press the recent apps button beside the phone and swipe it away. **Run app**, above the
  phone, opens it again.
- [`docs/depot-api.md`](docs/depot-api.md) is what the depot promises.
- The **Tests** tab checks the rules without a phone. Most fail today. They don't check the screen.
- Everything is yours except the depot, its docs and the tests. The tests use `createRound({ api, storage })` with
  `start()`, `refresh()`, `markDelivered()` and `getState()`, and read `stops`, `waiting` and `problems` from the
  state, so keep those.
- The app runs in Expo Go, so a new library has to be one Expo Go includes.

```
src/round.ts          the round: loading it and marking deliveries
src/RoundScreen.tsx   the screen
src/TestPanel.tsx     the grey panel
src/storage.ts        what the app can keep on the phone
App.tsx               puts them together
server/depot.ts       the depot (read-only)
```
