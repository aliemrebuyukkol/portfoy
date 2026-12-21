import SwiftUI
import PDFKit
import UniformTypeIdentifiers

struct PatternRequest {
    let index: Int
    let name: String
    let row: Int
    let total: Int
    let page: Int
    let id: UUID?
    let notes: [Int: String]

    init?(_ input: [String: Any]) {
        guard let index = input["index"] as? Int, (0..<24).contains(index),
              let name = input["title"] as? String, name.count <= 36,
              let total = input["total"] as? Int, (1...9999).contains(total),
              let row = input["row"] as? Int, (0...total).contains(row) else { return nil }
        self.index = index
        self.name = name
        self.row = row
        self.total = total
        page = max(1, min(input["page"] as? Int ?? 1, 500))
        id = (input["id"] as? String).flatMap(UUID.init(uuidString:))
        var cues = [Int: String]()
        for note in input["cues"] as? [[String: Any]] ?? [] {
            if let at = note["at"] as? Int, let text = note["text"] as? String {
                cues[at] = text
            }
        }
        notes = cues
    }
}

enum PatternFiles {
    static let folder = URL.applicationSupportDirectory.appending(path: "Patterns", directoryHint: .isDirectory)
    static func url(_ id: UUID) -> URL {
        folder.appendingPathComponent(id.uuidString + ".pdf")
    }

    enum Problem: LocalizedError {
        case missing, size, invalid, protected, pages
        var errorDescription: String? {
            switch self {
            case .missing: return NSLocalizedString("pdf.missing", comment: "")
            case .size: return NSLocalizedString("pdf.size", comment: "")
            case .invalid: return NSLocalizedString("pdf.invalid", comment: "")
            case .protected: return NSLocalizedString("pdf.protected", comment: "")
            case .pages: return NSLocalizedString("pdf.pages", comment: "")
            }
        }
    }

    static func load(_ source: URL, copying: Bool, id: UUID) throws -> PDFDocument {
        let access = copying && source.startAccessingSecurityScopedResource()
        defer { if access { source.stopAccessingSecurityScopedResource() } }
        if !copying && !FileManager.default.fileExists(atPath: source.path) { throw Problem.missing }
        let limit = 25 * 1024 * 1024
        guard let size = try source.resourceValues(forKeys: [.fileSizeKey]).fileSize, size <= limit else { throw Problem.size }
        let data = try Data(contentsOf: source)
        guard data.count <= limit, let document = PDFDocument(data: data) else { throw Problem.invalid }
        guard !document.isLocked else { throw Problem.protected }
        guard (1...500).contains(document.pageCount), document.page(at: 0) != nil else { throw Problem.pages }
        if copying {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            try data.write(to: url(id), options: [.atomic, .completeFileProtection])
        }
        return document
    }

    static func ids(_ json: Any?) -> Set<UUID> {
        guard let state = json as? [String: Any], let list = state["notebook"] as? [[String: Any]] else { return [] }
        return Set(list.compactMap { item in
            guard let pdf = item["pdf"] as? [String: Any], let key = pdf["id"] as? String else { return nil }
            return UUID(uuidString: key)
        })
    }
}

@MainActor
final class PatternPicker: NSObject, UIDocumentPickerDelegate {
    weak var host: UIViewController?
    var update: ((Int, UUID, Int, Int) -> Void)?
    private var pending: PatternRequest?
    private var loading = false

    func start(_ request: PatternRequest, pick: Bool) {
        guard let host, host.presentedViewController == nil, !loading else { return }
        if !pick, let id = request.id {
            read(PatternFiles.url(id), request, id: id, copying: false)
        } else {
            pending = request
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.pdf], asCopy: true)
            picker.delegate = self
            host.present(picker, animated: true)
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { pending = nil }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let request = pending, let source = urls.first else { return }
        pending = nil
        let load = { [weak self] in
            guard let self else { return }
            self.read(source, request, id: UUID(), copying: true)
        }
        if controller.isBeingDismissed, let transition = controller.transitionCoordinator {
            if transition.animate(alongsideTransition: nil, completion: { _ in load() }) { return }
        }
        if controller.presentingViewController != nil {
            controller.dismiss(animated: true, completion: load)
        } else {
            load()
        }
    }

    private func read(_ url: URL, _ request: PatternRequest, id: UUID, copying: Bool) {
        loading = true
        let spinner = UIActivityIndicatorView(style: .large)
        if let view = host?.view {
            spinner.center = view.center
            view.addSubview(spinner)
            view.isUserInteractionEnabled = false
            spinner.startAnimating()
        }
        Task { [self] in
            defer {
                host?.view.isUserInteractionEnabled = true
                spinner.removeFromSuperview()
                loading = false
            }
            do {
                let document = try await Task.detached(priority: .userInitiated) {
                    try PatternFiles.load(url, copying: copying, id: id)
                }.value
                guard let host else { return }
                let page = min(request.page, document.pageCount)
                update?(request.index, id, page, request.row)
                let reader = PatternReader(document: document, request: request, progress: ReaderProgress(page: page, row: request.row)) { [weak self] at, row in
                    self?.update?(request.index, id, at, row)
                }
                let screen = UIHostingController(rootView: reader)
                screen.modalPresentationStyle = .fullScreen
                host.present(screen, animated: true)
            } catch {
                let alert = UIAlertController(title: NSLocalizedString("pdf.openFailed", comment: ""), message: error.localizedDescription, preferredStyle: .alert)
                alert.addAction(UIAlertAction(title: NSLocalizedString("pdf.pick", comment: ""), style: .default) { [weak self] _ in
                    self?.start(request, pick: true)
                })
                alert.addAction(UIAlertAction(title: NSLocalizedString("common.close", comment: ""), style: .cancel))
                host?.present(alert, animated: true)
            }
        }
    }
}

private struct SheetView: UIViewRepresentable {
    let document: PDFDocument
    let index: Int
    func makeUIView(context: Context) -> PDFView {
        let view = PDFView()
        view.displayMode = .singlePage
        view.backgroundColor = .secondarySystemBackground
        view.document = document
        if let page = document.page(at: index) { view.go(to: page) }
        view.autoScales = true
        return view
    }
    func updateUIView(_ view: PDFView, context: Context) {
        if let page = document.page(at: index), view.currentPage !== page {
            view.go(to: page)
            view.autoScales = true
        }
    }
}

private final class ReaderProgress: ObservableObject {
    @Published var page: Int
    @Published var row: Int
    @Published var showGuide = false
    @Published var position: CGFloat = 0.5

    init(page: Int, row: Int) {
        self.page = page
        self.row = row
    }
}

private struct PatternReader: View {
    let document: PDFDocument
    let request: PatternRequest
    @ObservedObject var progress: ReaderProgress
    let update: (Int, Int) -> Void
    @Environment(\.dismiss) private var dismiss
    private let pine = Color(red: 0.12, green: 0.32, blue: 0.24)

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Button(NSLocalizedString("common.done", comment: "")) { dismiss() }.frame(minHeight: 44)
                Spacer()
                Text(request.name).font(.headline).lineLimit(1)
                Spacer()
                Button { progress.showGuide.toggle() } label: {
                    Image(systemName: "ruler").frame(width: 48, height: 44).contentShape(Rectangle())
                }.accessibilityLabel(NSLocalizedString(progress.showGuide ? "pdf.hideGuide" : "pdf.showGuide", comment: ""))
            }.padding(.horizontal)
            GeometryReader { geo in
                SheetView(document: document, index: progress.page - 1)
                    .overlay {
                        if progress.showGuide {
                            Rectangle().fill(.orange.opacity(0.23)).frame(height: 26)
                                .overlay(alignment: .bottom) { Rectangle().fill(.orange).frame(height: 2) }
                                .overlay(alignment: .trailing) {
                                    Image(systemName: "arrow.up.and.down").foregroundStyle(.white)
                                        .padding(7).background(pine, in: Circle())
                                }
                                .frame(height: 44).contentShape(Rectangle())
                                .position(x: geo.size.width / 2, y: progress.position * geo.size.height)
                                .gesture(DragGesture(coordinateSpace: .named("pattern")).onChanged { value in
                                    progress.position = min(0.96, max(0.04, value.location.y / max(geo.size.height, 1)))
                                })
                                .accessibilityLabel(NSLocalizedString("pdf.guide", comment: ""))
                                .accessibilityAdjustableAction { direction in
                                    progress.position = min(0.96, max(0.04, progress.position + (direction == .increment ? 0.04 : -0.04)))
                                }
                        }
                    }.coordinateSpace(name: "pattern")
            }
            HStack {
                Button { progress.page -= 1 } label: { Image(systemName: "chevron.left").frame(width: 48, height: 44).contentShape(Rectangle()) }
                    .disabled(progress.page <= 1).accessibilityLabel(NSLocalizedString("pdf.prevPage", comment: ""))
                Spacer()
                Menu(String(format: NSLocalizedString("pdf.pageOf", comment: ""), progress.page, document.pageCount)) {
                    ForEach(1...document.pageCount, id: \.self) { number in
                        Button(String(format: NSLocalizedString("pdf.pageNum", comment: ""), number)) { progress.page = number }
                    }
                }
                Spacer()
                Button { progress.page += 1 } label: { Image(systemName: "chevron.right").frame(width: 48, height: 44).contentShape(Rectangle()) }
                    .disabled(progress.page >= document.pageCount).accessibilityLabel(NSLocalizedString("pdf.nextPage", comment: ""))
            }.padding(.horizontal)
            if let note = request.notes[progress.row + 1] {
                Text(note).font(.callout.bold()).padding(8).frame(maxWidth: .infinity)
                    .background(.orange.opacity(0.18)).accessibilityLabel(String(format: NSLocalizedString("pdf.rowNotePrefix", comment: ""), note))
            }
            HStack(spacing: 12) {
                Button { progress.row -= 1 } label: { Image(systemName: "minus").frame(width: 52, height: 52).contentShape(Circle()) }
                    .background(pine.opacity(0.10), in: Circle()).disabled(progress.row == 0).accessibilityLabel(NSLocalizedString("pdf.undoRow", comment: ""))
                Button { progress.row += 1 } label: {
                    Text(progress.row == request.total ? NSLocalizedString("pdf.allDone", comment: "") : String(format: NSLocalizedString("pdf.finishRow", comment: ""), progress.row + 1))
                        .font(.headline).frame(maxWidth: .infinity, minHeight: 52).contentShape(Rectangle())
                }.foregroundStyle(.white).background(pine, in: Capsule()).disabled(progress.row == request.total)
            }.padding(.horizontal).padding(.vertical, 8)
            Text(String(format: NSLocalizedString("pdf.rowsDone", comment: ""), progress.row, request.total)).font(.footnote).padding(.bottom, 6)
        }
        .tint(pine).foregroundStyle(pine).background(Color(red: 0.99, green: 0.98, blue: 0.95))
        .preferredColorScheme(.light)
        .onChange(of: progress.page) { update(progress.page, progress.row) }
        .onChange(of: progress.row) { update(progress.page, progress.row) }
    }
}
