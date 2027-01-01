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
                    ForEach(Array(list.bookings.enumerated()), id: \.offset) { _, booking in
                        BookingRow(booking: booking) {
                            Task { await list.markArrived(booking.id) }
                        }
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
                Label(arrivedText, systemImage: "checkmark")
                    .foregroundStyle(.green)
            } else {
                Button("Arrived", action: onArrived)
                    .buttonStyle(.bordered)
            }
        }
    }
}
