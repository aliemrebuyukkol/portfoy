import SwiftUI
import PDFKit
import UniformTypeIdentifiers

struct PatternCounterSummary: Identifiable {
    let id: Int
    let name: String
    let value: Int
    let cycle: Int
}

struct PatternRequest {
    let index: Int
    let name: String
    let row: Int
    let total: Int
    let page: Int
    let id: UUID?
    let notes: [Int: String]
    let linkedCounters: [PatternCounterSummary]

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
        var counters = [PatternCounterSummary]()
        for raw in input["counters"] as? [[String: Any]] ?? [] {
            if let cid = raw["id"] as? Int,
               let cname = raw["name"] as? String,
               let cval = raw["value"] as? Int,
               let ccycle = raw["cycle"] as? Int,
               raw["linked"] as? Bool == true {
                counters.append(PatternCounterSummary(id: cid, name: cname, value: cval, cycle: ccycle))
            }
        }
        linkedCounters = counters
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
                let reader = PatternReader(document: document, request: request, pdfID: id, progress: ReaderProgress(pdfID: id, page: page, row: request.row)) { [weak self] at, row in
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
    let pdfID: UUID
    let baseRow: Int
    @Published var page: Int
    @Published var row: Int
    @Published var showGuide: Bool
    @Published var showVertical: Bool
    @Published var keepAwake: Bool
    @Published var position: CGFloat
    @Published var verticalPosition: CGFloat
    @Published var bandHeight: CGFloat
    @Published var colorIndex: Int
    @Published var showJumpAlert = false
    @Published var jumpText = ""

    private var keyPrefix: String { "yuma.pdf.guide." + pdfID.uuidString }

    init(pdfID: UUID, page: Int, row: Int) {
        self.pdfID = pdfID
        self.baseRow = row
        self.page = page
        self.row = row
        let ud = UserDefaults.standard
        let prefix = "yuma.pdf.guide." + pdfID.uuidString
        let savedY = ud.double(forKey: prefix + ".y")
        let savedX = ud.double(forKey: prefix + ".x")
        let savedH = ud.double(forKey: prefix + ".h")
        self.showGuide = ud.bool(forKey: prefix + ".on")
        self.showVertical = ud.bool(forKey: prefix + ".v")
        self.keepAwake = true
        self.position = (savedY >= 0.04 && savedY <= 0.96) ? CGFloat(savedY) : 0.5
        self.verticalPosition = (savedX >= 0.04 && savedX <= 0.96) ? CGFloat(savedX) : 0.5
        self.bandHeight = (savedH >= 16 && savedH <= 64) ? CGFloat(savedH) : 28
        self.colorIndex = ud.integer(forKey: prefix + ".c") % 3
    }

    func persistGuide() {
        let ud = UserDefaults.standard
        ud.set(showGuide, forKey: keyPrefix + ".on")
        ud.set(showVertical, forKey: keyPrefix + ".v")
        ud.set(Double(position), forKey: keyPrefix + ".y")
        ud.set(Double(verticalPosition), forKey: keyPrefix + ".x")
        ud.set(Double(bandHeight), forKey: keyPrefix + ".h")
        ud.set(colorIndex, forKey: keyPrefix + ".c")
    }
}

private struct PatternReader: View {
    let document: PDFDocument
    let request: PatternRequest
    let pdfID: UUID
    @ObservedObject var progress: ReaderProgress
    let update: (Int, Int) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var priorIdleTimer = false
    private let pine = Color(red: 0.12, green: 0.32, blue: 0.24)
    private let guideColors: [Color] = [.orange, Color(red: 0.14, green: 0.44, blue: 0.30), .blue]

    private var activeGuideColor: Color {
        guideColors[abs(progress.colorIndex) % guideColors.count]
    }

    private func linkedValue(for c: PatternCounterSummary) -> String {
        let delta = progress.row - progress.baseRow
        let v = max(0, min(9999, c.value + delta))
        if c.cycle > 0 {
            let step = v == 0 ? 0 : ((v - 1) % c.cycle) + 1
            return "\(step)/\(c.cycle)"
        }
        return "\(v)"
    }

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 6) {
                Button(NSLocalizedString("common.done", comment: "")) { dismiss() }.frame(minHeight: 44)
                Spacer()
                Text(request.name).font(.headline).lineLimit(1)
                Spacer()
                Button {
                    progress.keepAwake.toggle()
                    UIApplication.shared.isIdleTimerDisabled = progress.keepAwake
                } label: {
                    Image(systemName: progress.keepAwake ? "sun.max.fill" : "sun.max")
                        .frame(width: 40, height: 44).contentShape(Rectangle())
                }
                .accessibilityLabel(progress.keepAwake ? "Keep screen awake: on" : "Keep screen awake: off")
                Menu {
                    Button {
                        progress.showGuide.toggle()
                        progress.persistGuide()
                    } label: {
                        Label(NSLocalizedString(progress.showGuide ? "pdf.hideGuide" : "pdf.showGuide", comment: ""), systemImage: "ruler")
                    }
                    Button {
                        progress.showVertical.toggle()
                        progress.persistGuide()
                    } label: {
                        Label(progress.showVertical ? "Hide vertical marker" : "Show vertical marker", systemImage: "line.3.horizontal.decrease")
                    }
                    Divider()
                    Button("Thin bar") { progress.bandHeight = 18; progress.showGuide = true; progress.persistGuide() }
                    Button("Medium bar") { progress.bandHeight = 28; progress.showGuide = true; progress.persistGuide() }
                    Button("Tall bar") { progress.bandHeight = 46; progress.showGuide = true; progress.persistGuide() }
                    Divider()
                    Button("Switch highlight color") {
                        progress.colorIndex = (progress.colorIndex + 1) % 3
                        progress.showGuide = true
                        progress.persistGuide()
                    }
                } label: {
                    Image(systemName: progress.showGuide || progress.showVertical ? "ruler.fill" : "ruler")
                        .frame(width: 44, height: 44).contentShape(Rectangle())
                }
                .accessibilityLabel(NSLocalizedString(progress.showGuide ? "pdf.hideGuide" : "pdf.showGuide", comment: ""))
            }.padding(.horizontal)
            GeometryReader { geo in
                SheetView(document: document, index: progress.page - 1)
                    .overlay {
                        if progress.showVertical {
                            Rectangle().fill(activeGuideColor.opacity(0.20)).frame(width: 18)
                                .overlay(alignment: .leading) { Rectangle().fill(activeGuideColor).frame(width: 2) }
                                .overlay(alignment: .top) {
                                    Image(systemName: "arrow.left.and.right").font(.caption2).foregroundStyle(.white)
                                        .padding(6).background(pine, in: Circle()).padding(.top, 8)
                                }
                                .frame(width: 44).contentShape(Rectangle())
                                .position(x: progress.verticalPosition * geo.size.width, y: geo.size.height / 2)
                                .gesture(DragGesture(coordinateSpace: .named("pattern")).onChanged { value in
                                    progress.verticalPosition = min(0.96, max(0.04, value.location.x / max(geo.size.width, 1)))
                                }.onEnded { _ in progress.persistGuide() })
                        }
                    }
                    .overlay {
                        if progress.showGuide {
                            Rectangle().fill(activeGuideColor.opacity(0.22)).frame(height: progress.bandHeight)
                                .overlay(alignment: .bottom) { Rectangle().fill(activeGuideColor).frame(height: 2) }
                                .overlay(alignment: .trailing) {
                                    Image(systemName: "arrow.up.and.down").foregroundStyle(.white)
                                        .padding(7).background(pine, in: Circle())
                                }
                                .frame(height: max(44, progress.bandHeight)).contentShape(Rectangle())
                                .position(x: geo.size.width / 2, y: progress.position * geo.size.height)
                                .gesture(DragGesture(coordinateSpace: .named("pattern")).onChanged { value in
                                    progress.position = min(0.96, max(0.04, value.location.y / max(geo.size.height, 1)))
                                }.onEnded { _ in progress.persistGuide() })
                                .accessibilityLabel(NSLocalizedString("pdf.guide", comment: ""))
                                .accessibilityAdjustableAction { direction in
                                    progress.position = min(0.96, max(0.04, progress.position + (direction == .increment ? 0.04 : -0.04)))
                                    progress.persistGuide()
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
            if !request.linkedCounters.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(request.linkedCounters) { counter in
                            HStack(spacing: 4) {
                                Image(systemName: "link").font(.caption2)
                                Text(counter.name).font(.caption.weight(.semibold))
                                Text(linkedValue(for: counter)).font(.caption.monospacedDigit().bold())
                            }
                            .padding(.horizontal, 10).padding(.vertical, 5)
                            .background(pine.opacity(0.11), in: Capsule())
                        }
                    }.padding(.horizontal)
                }.padding(.bottom, 4)
            }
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
            Button {
                progress.jumpText = String(progress.row)
                progress.showJumpAlert = true
            } label: {
                HStack(spacing: 5) {
                    Text(String(format: NSLocalizedString("pdf.rowsDone", comment: ""), progress.row, request.total))
                    Image(systemName: "pencil").font(.caption2)
                }.font(.footnote).padding(.bottom, 6)
            }
        }
        .tint(pine).foregroundStyle(pine).background(Color(red: 0.99, green: 0.98, blue: 0.95))
        .preferredColorScheme(.light)
        .alert(request.name, isPresented: $progress.showJumpAlert) {
            TextField("0–\(request.total)", text: $progress.jumpText).keyboardType(.numberPad)
            Button(NSLocalizedString("common.ok", comment: "")) {
                if let val = Int(progress.jumpText.trimmingCharacters(in: .whitespaces)), (0...request.total).contains(val) {
                    progress.row = val
                }
            }
            Button(NSLocalizedString("common.close", comment: ""), role: .cancel) {}
        }
        .onAppear {
            priorIdleTimer = UIApplication.shared.isIdleTimerDisabled
            UIApplication.shared.isIdleTimerDisabled = progress.keepAwake
        }
        .onDisappear {
            UIApplication.shared.isIdleTimerDisabled = priorIdleTimer
        }
        .onChange(of: progress.page) { update(progress.page, progress.row) }
        .onChange(of: progress.row) { update(progress.page, progress.row) }
    }
}
