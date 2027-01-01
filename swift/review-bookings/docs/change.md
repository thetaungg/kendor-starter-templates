# Search and arrivals

*Priya's change, written with an AI assistant. The code is in the project already; [`change.diff`](change.diff) shows
what it changed.*

Hosts can now:

- **search** tonight's bookings by name or phone number while they type
- **mark guests as arrived**: it shows right away, and is taken back if the server couldn't save it
- see **how many bookings have arrived**, at the top of the list

I also made the time formatting simpler, and one helper now does both times. I tried it on my phone and everything
works. Undoing an arrival isn't done yet, see the TODO in `BookingList.swift`.
