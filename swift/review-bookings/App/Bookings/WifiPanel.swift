import SwiftUI

/// Not part of the app hosts get: it sets the wifi and shows what really reached the server.
struct WifiPanel: View {
    @Bindable var server: RestaurantServer

    private var savedCount: Int { server.saved.filter { $0.arrivedAt != nil }.count }

    var body: some View {
        HStack {
            Text("Wifi")

            Picker("Wifi", selection: $server.wifi) {
                ForEach(RestaurantServer.Wifi.allCases, id: \.self) { wifi in
                    Text(wifi.rawValue).tag(wifi)
                }
            }
            .pickerStyle(.segmented)

            Text("Saved: \(savedCount)")
                .monospacedDigit()
        }
        .font(.subheadline)
        .padding()
        .background(.thinMaterial)
    }
}
