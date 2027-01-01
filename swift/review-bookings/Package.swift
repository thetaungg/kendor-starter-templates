// swift-tools-version:6.0
import PackageDescription

// Only for the tests: it runs the app's model on Linux. Xcode builds the app from App/Bookings.xcodeproj.
let package = Package(
    name: "Bookings",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Model", path: "App/Bookings/Model"),
        .testTarget(name: "ModelTests", dependencies: ["Model"]),
    ]
)
