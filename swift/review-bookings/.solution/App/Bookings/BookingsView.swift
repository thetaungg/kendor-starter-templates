import SwiftUI

struct BookingsView: View {
    let list: BookingList

    @State private var text = ""

    var body: some View {
        NavigationStack {
            List {
                if let message = list.message {
                    Text(message).foregroundStyle(.red)
                }

                Section("\(list.arrivedCount) of \(list.totalCount) arrived") {
                    ForEach(list.bookings) { booking in
                        BookingRow(
                            booking: booking,
                            onArrived: { Task { await list.markArrived(booking.id) } },
                            onUndo: { Task { await list.undoArrived(booking.id) } }
                        )
                    }
                }
            }
            .navigationTitle("Tonight")
            .searchable(text: $text, prompt: "Name or phone number")
            .onChange(of: text) {
                Task { await list.search(text) }
            }
            .task { await list.load() }
        }
    }
}

struct BookingRow: View {
    let booking: Booking
    let onArrived: () -> Void
    let onUndo: () -> Void

    var body: some View {
        HStack {
            Text(booking.timeText)
                .monospacedDigit()

            VStack(alignment: .leading) {
                Text(booking.name)
                Text("\(booking.guests) guests")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }

            Spacer()

            if let arrivedText = booking.arrivedText {
                HStack(spacing: 4) {
                    Image(systemName: "checkmark")
                    Text(arrivedText).monospacedDigit()
                }
                .foregroundStyle(.green)

                Button("Undo", action: onUndo)
                    .buttonStyle(.borderless)
                    .accessibilityLabel("Undo \(booking.name) arrived")
            } else {
                Button("Arrived", action: onArrived)
                    .buttonStyle(.bordered)
                    .accessibilityLabel("\(booking.name) arrived")
            }
        }
    }
}
