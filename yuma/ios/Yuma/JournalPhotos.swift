import PhotosUI
import ImageIO
import UniformTypeIdentifiers

enum JournalFiles {
    static let folder = URL.applicationSupportDirectory.appending(path: "Journal", directoryHint: .isDirectory)
    static func url(_ id: UUID) -> URL { folder.appendingPathComponent(id.uuidString + ".jpg") }

    static func ids(_ json: Any?) -> Set<UUID> {
        guard let state = json as? [String: Any], let list = state["notebook"] as? [[String: Any]] else { return [] }
        return Set(list.flatMap { $0["journal"] as? [[String: Any]] ?? [] }.compactMap { entry in
            (entry["photo"] as? String).flatMap(UUID.init(uuidString:))
        })
    }

    static func jpeg(_ url: URL, pixels: Int) -> Data? {
        let options: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: pixels]
        guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else { return nil }
        let data = NSMutableData()
        guard let destination = CGImageDestinationCreateWithData(data, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        CGImageDestinationAddImage(destination, image, [kCGImageDestinationLossyCompressionQuality: 0.83] as CFDictionary)
        return CGImageDestinationFinalize(destination) ? data as Data : nil
    }

    static func store(_ source: URL?) -> UUID? {
        guard let source, let data = jpeg(source, pixels: 1600) else { return nil }
        let id = UUID()
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            try data.write(to: url(id), options: [.atomic, .completeFileProtection])
            return id
        } catch { return nil }
    }
}

@MainActor
final class JournalPhotos: NSObject, PHPickerViewControllerDelegate {
    weak var host: UIViewController?
    var result: ((String, String, String) -> Void)?
    private var selecting = false
    private let queue: OperationQueue = {
        let q = OperationQueue()
        q.maxConcurrentOperationCount = 2
        q.qualityOfService = .userInitiated
        return q
    }()

    func pick() {
        guard !selecting, let host, host.presentedViewController == nil else {
            result?("error", "", "")
            return
        }
        selecting = true
        var config = PHPickerConfiguration()
        config.filter = .images
        config.selectionLimit = 1
        let picker = PHPickerViewController(configuration: config)
        picker.delegate = self
        host.present(picker, animated: true)
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let provider = results.first?.itemProvider else {
            selecting = false
            result?("cancel", "", "")
            return
        }
        provider.loadFileRepresentation(forTypeIdentifier: UTType.image.identifier) { [weak self] source, _ in
            let id = JournalFiles.store(source)
            Task { @MainActor in
                self?.selecting = false
                self?.result?(id == nil ? "error" : "added", id?.uuidString ?? "", "")
            }
        }
    }

    func read(_ id: UUID, large: Bool) {
        queue.addOperation { [weak self] in
            let data = JournalFiles.jpeg(JournalFiles.url(id), pixels: large ? 1600 : 480)
            let encoded = data?.base64EncodedString() ?? ""
            Task { @MainActor in
                self?.result?(large ? "full" : "thumb", id.uuidString, encoded)
            }
        }
    }
}
