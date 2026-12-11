import Foundation
import Network

/// Server HTTP minimale per servire l'app web inclusa nel bundle.
///
/// Vive solo su 127.0.0.1 e su una porta fissa. La porta fissa è importante:
/// l'origine `http://127.0.0.1:47821` resta la stessa a ogni avvio, quindi
/// localStorage (carte, saldi, ordine) non viene perso.
final class LocalWebServer {
    static let host = "127.0.0.1"
    static let port: UInt16 = 47821
    static let shared = LocalWebServer()

    private let queue = DispatchQueue(label: "com.private.wallet.localweb")
    private let rootURL: URL
    private var listener: NWListener?
    private var starting = false
    private var ready = false
    private var readyHandlers: [(UInt16) -> Void] = []
    private var errorHandlers: [(String) -> Void] = []

    init(rootURL: URL? = nil) {
        let fallback = Bundle.main.resourceURL ?? URL(fileURLWithPath: NSTemporaryDirectory())
        self.rootURL = rootURL ?? fallback.appendingPathComponent("www", isDirectory: true)
    }

    func start(onReady: @escaping (UInt16) -> Void, onError: @escaping (String) -> Void) {
        queue.async {
            if self.ready {
                DispatchQueue.main.async { onReady(LocalWebServer.port) }
                return
            }
            self.readyHandlers.append(onReady)
            self.errorHandlers.append(onError)
            guard !self.starting else { return }
            self.starting = true

            var isDirectory: ObjCBool = false
            guard FileManager.default.fileExists(atPath: self.rootURL.path, isDirectory: &isDirectory),
                  isDirectory.boolValue else {
                self.fail("Web app mancante nel bundle.")
                return
            }

            do {
                let parameters = NWParameters.tcp
                parameters.allowLocalEndpointReuse = true
                parameters.requiredLocalEndpoint = .hostPort(
                    host: .ipv4(.loopback),
                    port: NWEndpoint.Port(rawValue: LocalWebServer.port)!
                )
                let listener = try NWListener(using: parameters)
                self.listener = listener
                listener.stateUpdateHandler = { [weak self] state in
                    guard let self else { return }
                    switch state {
                    case .ready:
                        self.ready = true
                        self.starting = false
                        let handlers = self.readyHandlers
                        self.readyHandlers.removeAll()
                        self.errorHandlers.removeAll()
                        DispatchQueue.main.async { handlers.forEach { $0(LocalWebServer.port) } }
                    case .waiting(let error):
                        self.fail("Server locale in attesa: \(error.localizedDescription)")
                    case .failed(let error):
                        self.fail("Server locale non avviato: \(error.localizedDescription)")
                    default:
                        break
                    }
                }
                listener.newConnectionHandler = { [weak self] connection in
                    self?.accept(connection)
                }
                listener.start(queue: self.queue)
            } catch {
                self.fail("Server locale non avviato: \(error.localizedDescription)")
            }
        }
    }

    private func fail(_ message: String) {
        starting = false
        ready = false
        listener?.cancel()
        listener = nil
        let handlers = errorHandlers
        errorHandlers.removeAll()
        readyHandlers.removeAll()
        DispatchQueue.main.async { handlers.forEach { $0(message) } }
    }

    // MARK: - Connessioni

    private func accept(_ connection: NWConnection) {
        connection.start(queue: queue)
        read(connection, buffer: Data())
    }

    private func read(_ connection: NWConnection, buffer: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 64 * 1024) { [weak self] data, _, isComplete, error in
            guard let self else { connection.cancel(); return }
            var buffer = buffer
            if let data { buffer.append(data) }
            if buffer.count > 128 * 1024 {
                self.sendError(connection, status: "413 Payload Too Large", text: "Richiesta troppo grande")
                return
            }
            if let end = buffer.range(of: Data("\r\n\r\n".utf8)) {
                let head = String(decoding: buffer[..<end.lowerBound], as: UTF8.self)
                self.respond(connection, head: head)
                return
            }
            if error != nil || isComplete {
                connection.cancel()
                return
            }
            self.read(connection, buffer: buffer)
        }
    }

    private func respond(_ connection: NWConnection, head: String) {
        let lines = head.components(separatedBy: "\r\n")
        guard let requestLine = lines.first else {
            sendError(connection, status: "400 Bad Request", text: "Richiesta non valida")
            return
        }
        let parts = requestLine.split(separator: " ", maxSplits: 2, omittingEmptySubsequences: true)
        guard parts.count >= 2 else {
            sendError(connection, status: "400 Bad Request", text: "Richiesta non valida")
            return
        }

        let method = String(parts[0]).uppercased()
        guard method == "GET" || method == "HEAD" else {
            sendError(connection, status: "405 Method Not Allowed", text: "Metodo non consentito")
            return
        }

        var targetPath = String(parts[1])
        if let fragment = targetPath.firstIndex(of: "#") { targetPath = String(targetPath[..<fragment]) }
        let rawTarget = targetPath
        if let query = targetPath.firstIndex(of: "?") { targetPath = String(targetPath[..<query]) }
        var path = targetPath.removingPercentEncoding ?? targetPath
        if path == "/" { path = "/index.html" }

        if path == "/api/cardart-image" {
            let id = URLComponents(string: "http://127.0.0.1" + rawTarget)?
                .queryItems?.first(where: { $0.name == "id" })?.value ?? ""
            guard id.range(of: "^[A-Za-z0-9]{1,64}$", options: .regularExpression) != nil else {
                sendError(connection, status: "400 Bad Request", text: "Richiesta non valida")
                return
            }
            proxyCardImage(connection, id: id, headOnly: method == "HEAD")
            return
        }

        let root = rootURL.standardizedFileURL
        let relative = path.hasPrefix("/") ? String(path.dropFirst()) : path
        var target = root.appendingPathComponent(relative).standardizedFileURL
        let rootPrefix = root.path.hasSuffix("/") ? root.path : root.path + "/"
        guard target.path == root.path || target.path.hasPrefix(rootPrefix) else {
            sendError(connection, status: "403 Forbidden", text: "Percorso non consentito")
            return
        }

        var isDirectory: ObjCBool = false
        if FileManager.default.fileExists(atPath: target.path, isDirectory: &isDirectory), isDirectory.boolValue {
            target.appendPathComponent("index.html")
        }
        guard FileManager.default.fileExists(atPath: target.path),
              let fileData = try? Data(contentsOf: target) else {
            sendError(connection, status: "404 Not Found", text: "File non trovato")
            return
        }

        let mime = Self.mimeType(target.pathExtension)
        let total = fileData.count
        var requestedRange: String?
        if let rangeLine = lines.dropFirst().first(where: { $0.lowercased().hasPrefix("range:") }),
           let colon = rangeLine.firstIndex(of: ":") {
            requestedRange = String(rangeLine[rangeLine.index(after: colon)...])
                .trimmingCharacters(in: .whitespaces)
        }

        if let requestedRange = requestedRange, let range = Self.byteRange(requestedRange, total: total) {
            let body = fileData.subdata(in: range)
            let headers = [
                "HTTP/1.1 206 Partial Content",
                "Content-Type: \(mime)",
                "Content-Length: \(body.count)",
                "Content-Range: bytes \(range.lowerBound)-\(range.upperBound - 1)/\(total)",
                "Accept-Ranges: bytes",
                "Cache-Control: no-store",
                "X-Content-Type-Options: nosniff",
                "Connection: close",
                "",
                ""
            ].joined(separator: "\r\n")
            var response = Data(headers.utf8)
            if method == "GET" { response.append(body) }
            send(connection, response: response)
            return
        }

        if requestedRange != nil {
            let headers = [
                "HTTP/1.1 416 Range Not Satisfiable",
                "Content-Range: bytes */\(total)",
                "Content-Length: 0",
                "Connection: close",
                "",
                ""
            ].joined(separator: "\r\n")
            send(connection, response: Data(headers.utf8))
            return
        }

        let headers = [
            "HTTP/1.1 200 OK",
            "Content-Type: \(mime)",
            "Content-Length: \(total)",
            "Accept-Ranges: bytes",
            "Cache-Control: no-store",
            "X-Content-Type-Options: nosniff",
            "Connection: close",
            "",
            ""
        ].joined(separator: "\r\n")
        var response = Data(headers.utf8)
        if method == "GET" { response.append(fileData) }
        send(connection, response: response)
    }

    /// Scarica l'immagine CardArt e la serve dalla stessa origine dell'app:
    /// la pagina può copiarla sul dispositivo senza problemi di CORS.
    private func proxyCardImage(_ connection: NWConnection, id: String, headOnly: Bool) {
        guard let url = URL(string: "https://cardart.cc/c/\(id)/download") else {
            sendError(connection, status: "502 Bad Gateway", text: "Immagine non disponibile")
            return
        }
        var request = URLRequest(url: url)
        request.timeoutInterval = 20
        request.setValue("PrivateWallet/1.7", forHTTPHeaderField: "User-Agent")
        request.setValue("image/*", forHTTPHeaderField: "Accept")
        URLSession.shared.dataTask(with: request) { [weak self] data, response, _ in
            guard let self = self else { connection.cancel(); return }
            let http = response as? HTTPURLResponse
            let status = http?.statusCode ?? 0
            let mime = http?.mimeType ?? "image/jpeg"
            guard status >= 200, status < 300,
                  let data = data, !data.isEmpty, data.count <= 12 * 1024 * 1024 else {
                self.sendError(connection, status: "502 Bad Gateway", text: "Immagine non disponibile")
                return
            }
            let type = mime.hasPrefix("image/") ? mime : "image/jpeg"
            let headers = [
                "HTTP/1.1 200 OK",
                "Content-Type: \(type)",
                "Content-Length: \(data.count)",
                "Cache-Control: no-store",
                "Access-Control-Allow-Origin: *",
                "X-Content-Type-Options: nosniff",
                "Connection: close",
                "",
                ""
            ].joined(separator: "\r\n")
            var body = Data(headers.utf8)
            if !headOnly { body.append(data) }
            connection.send(content: body, completion: .contentProcessed { _ in connection.cancel() })
        }.resume()
    }

    private func sendError(_ connection: NWConnection, status: String, text: String) {
        let body = Data(text.utf8)
        let headers = [
            "HTTP/1.1 \(status)",
            "Content-Type: text/plain; charset=utf-8",
            "Content-Length: \(body.count)",
            "Cache-Control: no-store",
            "Connection: close",
            "",
            ""
        ].joined(separator: "\r\n")
        var response = Data(headers.utf8)
        response.append(body)
        send(connection, response: response)
    }

    private func send(_ connection: NWConnection, response: Data) {
        connection.send(content: response, completion: .contentProcessed { _ in
            connection.cancel()
        })
    }

    private static func byteRange(_ value: String, total: Int) -> Range<Int>? {
        guard total > 0, value.lowercased().hasPrefix("bytes=") else { return nil }
        let spec = value.dropFirst(6)
        let parts = spec.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }

        if parts[0].isEmpty {
            guard let suffix = Int(parts[1]), suffix > 0 else { return nil }
            let start = max(0, total - suffix)
            return start..<total
        }
        guard let start = Int(parts[0]), start >= 0, start < total else { return nil }
        var end = total - 1
        if !parts[1].isEmpty, let requestedEnd = Int(parts[1]) {
            end = min(requestedEnd, total - 1)
        }
        if start > end { return nil }
        return start..<(end + 1)
    }

    private static func mimeType(_ ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js": return "application/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webmanifest": return "application/manifest+json; charset=utf-8"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "webp": return "image/webp"
        case "svg": return "image/svg+xml"
        case "ico": return "image/x-icon"
        case "m4a": return "audio/mp4"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        default: return "application/octet-stream"
        }
    }
}
