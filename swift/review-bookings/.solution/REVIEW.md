# Review

Thanks Priya, the idea is right and the split between the list and the screen made this easy to follow. Some of it isn't
safe to ship yet.

## Must be fixed before Friday

- **The search can show an older answer.** Every letter starts a search and the last answer to arrive wins. On weak wifi
  "M" arrives after "Maria". Claire's first problem.
- **A failed save can untick somebody else.** `markArrived` remembers the row number, then waits. If the list changed
  meanwhile, it takes back the tick of whoever is in that row now, or crashes when the row is gone. Jonas's problem.
- **Failures are silent.** A tick that couldn't be saved just disappears, and a failed search leaves the old list under
  the new text. The host has no way to know.
- **The count follows the search.** "1 of 1 arrived" is about the rows on the screen, not the evening.
- **The times changed.** `hh:mm` shows 19:00 as 07:00, and without the restaurant's time zone it follows the phone. The
  description called this a simplification.

## Can wait

- Rows are identified by their position, so SwiftUI mixes up rows while searching. One line, so I fixed it too.
- Every letter asks the server. A short pause before searching would save most of those calls.

## What I changed, and what I left

- The list keeps the whole evening and only remembers which bookings a search found. The count and the ticks no longer
  depend on the search.
- Marking and undoing share one way of saving: one save at a time for a booking, taken back with a message if it fails.
- Left: two hosts with two phones don't see each other's ticks until the app is opened again. Worth asking Claire about.
