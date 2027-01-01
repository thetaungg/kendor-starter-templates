# Notes

## What was wrong

- A delivery was only marked on the screen. If sending it failed, nothing kept it, and the next refresh took the tick away.
- Nothing was saved when the driver tapped, so closing the app lost the morning.
- Nothing was ever sent again, and a second tap made a second delivery with another id: two texts.
- Failures only went to the console.

## What I changed, and why

- A delivery is saved on the phone first, with its id and the time at the door, and sent from there. It leaves the queue
  only when the depot has answered.
- One delivery is sent at a time. Without an answer the same one goes again, with the same id, so there's one text.
- The screen shows the depot's stops with the driver's own marks on top, so a refresh can't take a tick away.
- What the depot refuses leaves the queue and is shown at the stop, so it doesn't hold up the rest.
- It's saved under a new name, because phones that update still have the old app's data in another shape.

## What I'd do next

- Send while the app is in the background.
- Wait longer between tries when the signal stays bad, to save the battery.
- Decide what happens to the queue when a new day's round starts.
