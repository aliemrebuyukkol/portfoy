import SwiftUI

@main
struct YumaApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 252/255, green: 250/255, blue: 246/255)
                    .ignoresSafeArea()
                WorkshopScreen()
            }
            .preferredColorScheme(.light)
        }
    }
}

private struct WorkshopScreen: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> Workshop {
        Workshop()
    }

    func updateUIViewController(_ controller: Workshop, context: Context) {}

    static func dismantleUIViewController(_ controller: Workshop, coordinator: ()) {
        controller.stop()
    }
}
