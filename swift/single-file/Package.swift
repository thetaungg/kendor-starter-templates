// swift-tools-version:6.0
import PackageDescription

let package = Package(
    name: "Solution",
    targets: [
        .target(name: "Solution"),
        .testTarget(name: "SolutionTests", dependencies: ["Solution"]),
    ]
)
