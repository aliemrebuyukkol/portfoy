import UIKit
import WebKit
import StoreKit

/// Only the bundled entry point can send events to the app.
final class Workshop: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private let photos = JournalPhotos()
    private var photoIDs: Set<UUID> = []
    private var patternIDs: Set<UUID> = []
    private let patterns = PatternPicker()
    private let store = PlusStore()
    private let storeKey = "yuma.v1"
    private let entry = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web")
    private let guides: Set<String> = ["www.purlsoho.com", "thewoobles.com", "nimble-needles.com"]
    private var web: WKWebView?
    private var recovered = false
    private var focusing = false

    override func viewDidLoad() {
        super.viewDidLoad()
        photos.host = self
        photos.result = { [weak self] kind, id, image in
            self?.web?.callAsyncJavaScript("window.yumaPhoto(kind, id, image)",
                arguments: ["kind": kind, "id": id, "image": image],
                in: nil, in: .page, completionHandler: nil)
        }
        if let raw = UserDefaults.standard.string(forKey: storeKey) {
            let stored = try? JSONSerialization.jsonObject(with: Data(raw.utf8))
            photoIDs = JournalFiles.ids(stored)
            patternIDs = PatternFiles.ids(stored)
        }
        patterns.host = self
        patterns.update = { [weak self] index, id, page, row in
            self?.web?.callAsyncJavaScript("window.yumaPattern(index, id, page, row)",
                arguments: ["index": index, "id": id.uuidString, "page": page, "row": row],
                in: nil, in: .page, completionHandler: nil)
        }
        store.notify = { [weak self] owned, offers, message in
            self?.web?.callAsyncJavaScript("window.yumaStore(owned, offers, message)",
                arguments: ["owned": owned, "offers": offers, "message": message],
                in: nil, in: .page, completionHandler: nil)
        }
        view.backgroundColor = UIColor(red: 252/255, green: 250/255, blue: 246/255, alpha: 1)
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(syncIdleTimer), name: UIApplication.didBecomeActiveNotification, object: nil)
        center.addObserver(self, selector: #selector(syncIdleTimer), name: UIApplication.willResignActiveNotification, object: nil)
        loadWorkshop()
    }

    @objc private func syncIdleTimer(_ note: Notification) {
        let active = note.name == UIApplication.didBecomeActiveNotification
        UIApplication.shared.isIdleTimerDisabled = focusing && active
        if active { Task { await store.refresh() } }
    }

    func stop() {
        focusing = false
        UIApplication.shared.isIdleTimerDisabled = false
        web?.configuration.userContentController.removeScriptMessageHandler(forName: "yuma")
        web?.navigationDelegate = nil
        web?.stopLoading()
        web?.removeFromSuperview()
        web = nil
    }

    private func loadWorkshop() {
        stop()
        view.subviews.forEach { $0.removeFromSuperview() }
        guard let entry else { showRecovery(); return }
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = [.audio]
        let content = config.userContentController
        content.add(self, name: "yuma")
        // Inject preferred app localization so the offline workshop renders in the user's language.
        let preferredLang = Bundle.main.preferredLocalizations.first ?? Locale.preferredLanguages.first ?? "tr"
        if let langData = try? JSONEncoder().encode(preferredLang) {
            let langScript = "window.__yumaLang = " + String(decoding: langData, as: UTF8.self) + ";"
            content.addUserScript(WKUserScript(source: langScript, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        // JSON encoding keeps notes and names out of executable syntax.
        if let raw = UserDefaults.standard.string(forKey: storeKey),
           let data = try? JSONEncoder().encode(raw) {
            let script = "window.__yumaSave = " + String(decoding: data, as: UTF8.self) + ";"
            content.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        let browser = WKWebView(frame: view.bounds, configuration: config)
        web = browser
        browser.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        browser.navigationDelegate = self
        browser.isOpaque = false
        browser.scrollView.backgroundColor = view.backgroundColor
        browser.scrollView.contentInsetAdjustmentBehavior = .never
        view.addSubview(browser)
        browser.loadFileURL(entry, allowingReadAccessTo: entry.deletingLastPathComponent())
    }

    private func isEntry(_ url: URL?) -> Bool {
        guard let url, let entry, url.isFileURL else { return false }
        return url.standardizedFileURL.path == entry.standardizedFileURL.path
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        if action.targetFrame?.isMainFrame == true && isEntry(url) {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        if action.navigationType == .linkActivated, let url, url.scheme == "https",
           let host = url.host, guides.contains(host.lowercased()) {
            UIApplication.shared.open(url)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        Task { await store.refresh() }
        webView.evaluateJavaScript("!!document.querySelector('#top > *')") { [weak self, weak webView] result, _ in
            guard let self, let webView, self.web === webView else { return }
            if result as? Bool != true { self.showRecovery() }
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRecovery() }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRecovery() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if recovered { showRecovery(); return }
        recovered = true
        loadWorkshop()
    }

    private func showRecovery() {
        stop()
        let retry = UIButton(type: .system)
        retry.configuration = .tinted()
        retry.configuration?.title = NSLocalizedString("recovery.retry", comment: "")
        retry.configuration?.buttonSize = .large
        retry.titleLabel?.numberOfLines = 0
        retry.tintColor = UIColor(red: 16/255, green: 63/255, blue: 53/255, alpha: 1)
        retry.addAction(UIAction { [weak self] _ in
            self?.recovered = false
            self?.loadWorkshop()
        }, for: .touchUpInside)
        retry.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(retry)
        NSLayoutConstraint.activate([
            retry.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            retry.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            retry.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -40)
        ])
        UIAccessibility.post(notification: .screenChanged, argument: retry)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let web, message.webView === web, message.frameInfo.isMainFrame,
              isEntry(message.frameInfo.request.url), let request = message.body as? [String: Any],
              let event = request["event"] as? String else { return }
        switch event {
        case "pickMemory":
            photos.pick()
        case "readMemory":
            guard let key = request["id"] as? String, let id = UUID(uuidString: key), photoIDs.contains(id) else { return }
            photos.read(id, large: request["large"] as? Bool == true)
        case "pattern":
            guard let input = PatternRequest(request) else { return }
            patterns.start(input, pick: request["pick"] as? Bool == true)
        case "products", "purchase", "syncPlus":
            let plan = request["plan"] as? String
            let price = request["price"] as? String
            let intro = request["intro"] as? String
            Task { await store.handle(event, plan: plan, price: price, intro: intro) }
        case "legal":
            let destination: String
            switch request["page"] as? String {
            case "terms": destination = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            case "privacy": destination = "https://buyukkol.com/yuma/privacy/"
            case "support": destination = "https://buyukkol.com/yuma/support/"
            case "manage": destination = "https://apps.apple.com/account/subscriptions"
            default: return
            }
            if let url = URL(string: destination) { UIApplication.shared.open(url) }
        case "requestReview":
            if let scene = view.window?.windowScene {
                AppStore.requestReview(in: scene)
            }
        case "focus":
            focusing = request["on"] as? Bool == true
            UIApplication.shared.isIdleTimerDisabled = focusing && UIApplication.shared.applicationState == .active
        case "row":
            UISelectionFeedbackGenerator().selectionChanged()
        case "save", "backup":
            guard let text = request["body"] as? String, text.utf8.count <= 2_000_000,
                  let json = try? JSONSerialization.jsonObject(with: Data(text.utf8)),
                  json is [String: Any] else { reportFailure(); return }
            if event == "save" {
                UserDefaults.standard.set(text, forKey: storeKey)
                let newPhotos = JournalFiles.ids(json)
                for id in photoIDs.subtracting(newPhotos) {
                    try? FileManager.default.removeItem(at: JournalFiles.url(id))
                }
                photoIDs = newPhotos
                let newPatterns = PatternFiles.ids(json)
                for id in patternIDs.subtracting(newPatterns) {
                    try? FileManager.default.removeItem(at: PatternFiles.url(id))
                }
                patternIDs = newPatterns
            } else {
                share(Data(text.utf8), as: "Yuma-Yedek.json")
            }
        case "card":
            guard let base64 = request["body"] as? String, base64.utf8.count < 10_000_000,
                  let data = Data(base64Encoded: base64),
                  data.starts(with: [137,80,78,71,13,10,26,10]) else { reportFailure(); return }
            share(data, as: "Yuma-Projem.png")
        default:
            break
        }
    }

    private func share(_ data: Data, as name: String) {
        guard presentedViewController == nil else { return }
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        let url = folder.appendingPathComponent(name)
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            try data.write(to: url, options: [.atomic, .completeFileProtection])
        } catch {
            try? FileManager.default.removeItem(at: folder)
            reportFailure()
            return
        }
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        sheet.completionWithItemsHandler = { [weak self] _, _, _, error in
            try? FileManager.default.removeItem(at: folder)
            if error != nil { self?.reportFailure() }
        }
        present(sheet, animated: true)
    }

    private func reportFailure() {
        let alert = UIAlertController(
            title: NSLocalizedString("error.title", comment: ""),
            message: NSLocalizedString("error.storage", comment: ""),
            preferredStyle: .alert
        )
        alert.addAction(UIAlertAction(title: NSLocalizedString("common.ok", comment: ""), style: .default))
        present(alert, animated: true)
    }
}
