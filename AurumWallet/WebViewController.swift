import UIKit
import WebKit
import AppIntents
import UserNotifications
import LocalAuthentication

/// Wrapper WKWebView per il portafoglio PRIVATE.
/// Il delegato risponde "grant" alla richiesta di giroscopio: la pagina
/// riceve il permesso senza mostrare il prompt di sistema.
final class WebViewController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, UNUserNotificationCenterDelegate {
    static weak var current: WebViewController?
    private var webView: WKWebView!
    private var retryWork: DispatchWorkItem?
    private static let localHost = LocalWebServer.host

    /// File di backup nella cartella Documenti (visibile in Files app).
    private var backupFileURL: URL {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
        return docs.appendingPathComponent("private-wallet-backup.json")
    }

    /// Copia di sicurezza del backup creato dall'app precedente, prima che
    /// il nuovo origen locale possa sovrascriverlo con dati vuoti.
    private var migrationBackupFileURL: URL {
        backupFileURL.deletingLastPathComponent().appendingPathComponent("private-wallet-backup-offline.json")
    }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let ucc = config.userContentController
        ucc.add(self, name: "backup")
        ucc.add(self, name: "notify")
        ucc.add(self, name: "requestNotifyPermission")
        ucc.add(self, name: "cards")
        ucc.add(self, name: "biometric")
        ucc.add(self, name: "cardimage")

        // Ponte JS: invia un dump di localStorage a Swift in modo periodico.
        let script = WKUserScript(source: """
        (function(){
          if (window.__pwBackupInstalled) return; window.__pwBackupInstalled = true;
          function dump() {
            try {
              var out = {};
              for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (k && (k.indexOf('private.') === 0 || k.indexOf('aurum.') === 0)) out[k] = localStorage.getItem(k);
              }
              window.webkit.messageHandlers.backup.postMessage(JSON.stringify(out));
            } catch (e) {}
          }
          window.__pwDump = dump;
          setTimeout(dump, 3000);
          setInterval(dump, 60000);
          document.addEventListener('visibilitychange', function(){ if (document.hidden) dump(); });
          window.addEventListener('pagehide', dump);
        })();
        """, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        ucc.addUserScript(script)

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.backgroundColor = .black
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        self.webView = webView
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        WebViewController.current = self
        UNUserNotificationCenter.current().delegate = self
        prepareMigrationBackup()
        load()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        becomeFirstResponder()
        if webView.url == nil { load() }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    private func load() {
        retryWork?.cancel()
        LocalWebServer.shared.start { [weak self] port in
            guard let self else { return }
            guard let url = URL(string: "http://\(WebViewController.localHost):\(port)/index.html") else {
                self.showLocalServerError("Indirizzo locale non valido.")
                return
            }
            self.webView.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15))
        } onError: { [weak self] message in
            self?.showLocalServerError(message)
        }
    }

    private func showLocalServerError(_ message: String) {
        guard view.window != nil, presentedViewController == nil else { return }
        let alert = UIAlertController(title: "Portafoglio non disponibile", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Riprova", style: .default) { [weak self] _ in
            self?.load()
        })
        present(alert, animated: true)
    }

    private func prepareMigrationBackup() {
        let fm = FileManager.default
        guard !fm.fileExists(atPath: migrationBackupFileURL.path),
              fm.fileExists(atPath: backupFileURL.path) else { return }
        try? fm.copyItem(at: backupFileURL, to: migrationBackupFileURL)
    }

    private func restoreBackupJSON(preferMigration: Bool) -> String? {
        let urls = preferMigration
            ? [migrationBackupFileURL, backupFileURL]
            : [backupFileURL, migrationBackupFileURL]
        for url in urls {
            guard let data = try? Data(contentsOf: url),
                  let json = String(data: data, encoding: .utf8),
                  let object = try? JSONSerialization.jsonObject(with: data),
                  object is [String: Any] else { continue }
            return json
        }
        return nil
    }

    // MARK: - Permessi

    @available(iOS 15.0, *)
    func webView(
        _ webView: WKWebView,
        requestDeviceOrientationAndMotionPermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo,
        decisionHandler: @escaping (WKPermissionDecision) -> Void
    ) {
        decisionHandler(.grant)
    }

    @available(iOS 15.0, *)
    func webView(
        _ webView: WKWebView,
        requestMediaCapturePermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo,
        type: WKMediaCaptureType,
        decisionHandler: @escaping (WKPermissionDecision) -> Void
    ) {
        decisionHandler(.grant)
    }

    // MARK: - Alert JS (alert/confirm/prompt nativi, come in Safari)

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let ac = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        ac.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(ac, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let ac = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        ac.addAction(UIAlertAction(title: "Annulla", style: .cancel) { _ in completionHandler(false) })
        ac.addAction(UIAlertAction(title: "OK", style: .destructive) { _ in completionHandler(true) })
        present(ac, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let ac = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        ac.addTextField { tf in tf.text = defaultText }
        ac.addAction(UIAlertAction(title: "Annulla", style: .cancel) { _ in completionHandler(nil) })
        ac.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(ac.textFields?.first?.text) })
        present(ac, animated: true)
    }

    // MARK: - Script message handler (backup)

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "backup" {
            guard let body = message.body as? String else { return }
            do {
                try body.write(to: backupFileURL, atomically: true, encoding: .utf8)
            } catch {}
            return
        }
        if message.name == "notify" {
            var title = "Private Wallet"
            var body = ""
            if let dict = message.body as? [String: Any] {
                if let t = dict["title"] as? String { title = t }
                if let b = dict["body"] as? String { body = b }
            } else if let str = message.body as? String {
                body = str
            }
            scheduleLocalNotification(title: title, body: body)
            return
        }
        if message.name == "cards" {
            if let body = message.body as? String {
                UserDefaults.standard.set(body, forKey: "walletCards")
            } else if let dict = message.body as? [String: Any],
                      let data = try? JSONSerialization.data(withJSONObject: dict) {
                UserDefaults.standard.set(String(data: data, encoding: .utf8), forKey: "walletCards")
            }
            return
        }
        if message.name == "biometric" {
            let context = LAContext()
            var error: NSError?
            let reason = "Autorizza il pagamento"
            let policy: LAPolicy
            if context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) {
                policy = .deviceOwnerAuthenticationWithBiometrics
            } else if context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) {
                policy = .deviceOwnerAuthentication
            } else {
                DispatchQueue.main.async {
                    self.webView.evaluateJavaScript("if (typeof window.__biometricCallback === 'function') window.__biometricCallback(true);", completionHandler: nil)
                }
                return
            }
            context.evaluatePolicy(policy, localizedReason: reason) { success, _ in
                DispatchQueue.main.async {
                    let js = "if (typeof window.__biometricCallback === 'function') window.__biometricCallback(" + (success ? "true" : "false") + ");"
                    self.webView.evaluateJavaScript(js, completionHandler: nil)
                }
            }
            return
        }
        if message.name == "cardimage" {
            guard let body = message.body as? [String: Any],
                  let id = body["id"] as? String,
                  let token = body["token"] as? String,
                  id.range(of: "^[A-Za-z0-9]{1,64}$", options: .regularExpression) != nil else { return }
            downloadCardImage(id: id, token: token)
            return
        }
        if message.name == "requestNotifyPermission" {
            UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
                DispatchQueue.main.async {
                    let state = granted ? "granted" : "denied"
                    let on = granted ? "true" : "false"
                    self.webView.evaluateJavaScript("window.__nativeNotifyPermission='" + state + "';", completionHandler: nil)
                    self.webView.evaluateJavaScript("if(typeof notifyCfg!=='undefined'){notifyCfg.on=" + on + "; if(typeof saveNotify==='function')saveNotify();}", completionHandler: nil)
                    self.webView.evaluateJavaScript("if(typeof paintNotify==='function')paintNotify();", completionHandler: nil)
                }
            }
            return
        }
    }

    /// Scarica l'immagine CardArt e la passa alla pagina come data URL:
    /// così l'immagine resta sul dispositivo e non ricarica a ogni apertura.
    private func downloadCardImage(id: String, token: String) {
        guard let url = URL(string: "https://cardart.cc/c/\(id)/download") else {
            deliverCardImage(token: token, dataURL: nil)
            return
        }
        var request = URLRequest(url: url)
        request.timeoutInterval = 20
        request.setValue("PrivateWallet/1.5", forHTTPHeaderField: "User-Agent")
        request.setValue("image/*", forHTTPHeaderField: "Accept")
        URLSession.shared.dataTask(with: request) { [weak self] data, response, _ in
            guard let self = self else { return }
            let http = response as? HTTPURLResponse
            let status = http?.statusCode ?? 0
            let mime = http?.mimeType ?? "image/jpeg"
            guard status >= 200, status < 300,
                  let data = data, !data.isEmpty, data.count <= 12 * 1024 * 1024 else {
                self.deliverCardImage(token: token, dataURL: nil)
                return
            }
            let type = mime.hasPrefix("image/") ? mime : "image/jpeg"
            let dataURL = "data:\(type);base64,\(data.base64EncodedString())"
            self.deliverCardImage(token: token, dataURL: dataURL)
        }.resume()
    }

    private func deliverCardImage(token: String, dataURL: String?) {
        let payload: [String: Any] = ["token": token, "data": dataURL ?? ""]
        guard let json = try? JSONSerialization.data(withJSONObject: payload),
              let text = String(data: json, encoding: .utf8) else { return }
        DispatchQueue.main.async {
            self.webView.evaluateJavaScript(
                "if(typeof window.__cardImageResult==='function')window.__cardImageResult(\(text));",
                completionHandler: nil
            )
        }
    }

    private func scheduleLocalNotification(title: String, body: String) {
        let center = UNUserNotificationCenter.current()
        center.getNotificationSettings { settings in
            guard settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional || settings.authorizationStatus == .ephemeral else { return }
            DispatchQueue.main.async {
                let content = UNMutableNotificationContent()
                content.title = title
                content.body = body
                content.sound = .default
                let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
                let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: trigger)
                center.add(request, withCompletionHandler: { _ in })
            }
        }
    }

    // MARK: - Navigazione

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }
        if url.scheme == "http" || url.scheme == "https" {
            if url.host == Self.localHost {
                decisionHandler(.allow)
            } else {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
            }
            return
        }
        if url.scheme == "about" || url.scheme == "data" || url.scheme == "blob" {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    func webView(
        _ webView: WKWebView,
        didFailProvisionalNavigation navigation: WKNavigation!,
        withError error: Error
    ) {
        scheduleRetry()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        scheduleRetry()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // Attiva il giroscopio come su ABT Wallet: appena la pagina è pronta,
        // primiamo il sensore senza attendere un gesto dell'utente.
        webView.evaluateJavaScript("if (typeof primeTilt === 'function') primeTilt();", completionHandler: nil)

        // Stato permesso notifiche native, per la UI impostazioni.
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            DispatchQueue.main.async {
                let s: String
                switch settings.authorizationStatus {
                case .authorized, .provisional, .ephemeral: s = "granted"
                case .denied: s = "denied"
                default: s = "default"
                }
                self.webView.evaluateJavaScript("window.__nativeNotifyPermission='" + s + "';", completionHandler: nil)
                self.webView.evaluateJavaScript("if(typeof paintNotify==='function')paintNotify();", completionHandler: nil)
            }
        }

        // Migrazione al nuovo origine locale: unisce il backup una volta sola.
        // Se localStorage è vuoto (reinstallazione), il backup viene ripristinato.
        let walletKeysCount = """
        (function(){
          var n = 0;
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && (k.indexOf('private.') === 0 || k.indexOf('aurum.') === 0)) n++;
          }
          return n;
        })();
        """
        webView.evaluateJavaScript(walletKeysCount) { [weak self] result, _ in
            guard let self = self else { return }
            let count = (result as? Int) ?? 0
            let mergedKey = "offlineBackupMerged"
            let alreadyMerged = UserDefaults.standard.bool(forKey: mergedKey)
            if alreadyMerged && count > 0 { return }
            guard let json = self.restoreBackupJSON(preferMigration: !alreadyMerged) else { return }
            UserDefaults.standard.set(true, forKey: mergedKey)
            let escaped = json
                .replacingOccurrences(of: "\\", with: "\\\\")
                .replacingOccurrences(of: "'", with: "\\'")
            let js = """
            (function(){
              try {
                var d = JSON.parse('\(escaped)');
                var added = 0;
                for (var k in d) {
                  if (Object.prototype.hasOwnProperty.call(d, k) && localStorage.getItem(k) === null) {
                    localStorage.setItem(k, d[k]);
                    added++;
                  }
                }
                if (added > 0) location.reload();
              } catch (e) {}
            })();
            """
            self.webView.evaluateJavaScript(js, completionHandler: nil)
        }

        // Comando Rapido: se è stato richiesto un pagamento, apri la carta.
        self.consumeShortcutAmount()
    }

    // Mostra la notifica anche mentre l'app è in primo piano.
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        if #available(iOS 14.0, *) {
            completionHandler([.banner, .sound])
        } else {
            completionHandler([.alert, .sound])
        }
    }

    func consumeShortcutAmount() {
        guard let amount = UserDefaults.standard.string(forKey: "shortcutAmount") else { return }
        // Non consumare se la pagina non è ancora caricata: didFinish() riproverà.
        guard webView.url != nil && !webView.isLoading else { return }
        UserDefaults.standard.removeObject(forKey: "shortcutAmount")
        let cardId = UserDefaults.standard.string(forKey: "shortcutCard")
        UserDefaults.standard.removeObject(forKey: "shortcutCard")
        let escaped = amount.replacingOccurrences(of: "'", with: "\\'")
        let escapedCard = (cardId ?? "").replacingOccurrences(of: "'", with: "\\'")
        let js = "if (typeof shortcutPay === 'function') shortcutPay('\(escaped)', '\(escapedCard)');"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    private func scheduleRetry() {
        retryWork?.cancel()
        let work = DispatchWorkItem { [weak self] in
            self?.load()
        }
        retryWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 3, execute: work)
    }
}
// MARK: - Comandi Rapidi (App Intents)
struct PayShortcutIntent: AppIntent {
    static var title: LocalizedStringResource = "Paga con Private Wallet"
    static var description = IntentDescription("Apre la carta per il pagamento contactless con l'importo scelto.")
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Importo", default: "")
    var amount: String

    @Parameter(title: "Carta")
    var card: PaymentCardEntity

    func perform() async throws -> some IntentResult {
        await MainActor.run {
            if !amount.isEmpty { UserDefaults.standard.set(amount, forKey: "shortcutAmount") }
            UserDefaults.standard.set(card.id, forKey: "shortcutCard")
            WebViewController.current?.consumeShortcutAmount()
        }
        return .result()
    }
}

struct PaymentCardEntity: AppEntity {
    static var typeDisplayRepresentation = TypeDisplayRepresentation(name: "Carta")
    static var defaultQuery = PaymentCardQuery()
    var id: String
    var title: String
    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(title)")
    }
}

struct PaymentCardQuery: EntityQuery {
    func entities(for identifiers: [String]) async throws -> [PaymentCardEntity] {
        let cards = loadPaymentCards()
        return identifiers.compactMap { id in cards.first { $0.id == id } }
    }
    func suggestedEntities() async throws -> [PaymentCardEntity] {
        return loadPaymentCards()
    }
    func entities(matching string: String) async throws -> [PaymentCardEntity] {
        loadPaymentCards().filter { $0.title.localizedCaseInsensitiveContains(string) }
    }
}

private func loadPaymentCards() -> [PaymentCardEntity] {
    guard let data = UserDefaults.standard.string(forKey: "walletCards"),
          let jsonData = data.data(using: .utf8),
          let json = try? JSONSerialization.jsonObject(with: jsonData) as? [[String: Any]] else { return [] }
    return json.compactMap { dict in
        guard let id = dict["id"] as? String, let title = dict["title"] as? String else { return nil }
        return PaymentCardEntity(id: id, title: title)
    }
}

struct PrivateWalletShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: PayShortcutIntent(),
            phrases: ["Paga con \(.applicationName)", "Paga \(.applicationName)"],
            shortTitle: "Paga",
            systemImageName: "creditcard"
        )
    }
}
