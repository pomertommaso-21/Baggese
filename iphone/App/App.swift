import SafariServices
import UIKit
import WebKit

/* L'app vera per iPhone. Mostra la stessa app che sta online, quindi dati e versioni nuove arrivano da soli,
   e ne tiene una copia sul telefono (service worker) per aprirsi subito e anche senza rete. */
#if DEBUG
let INDIRIZZO = URL(string: ProcessInfo.processInfo.environment["INDIRIZZO"] ?? "https://pomertommaso-21.github.io/Baggese/")!
#else
let INDIRIZZO = URL(string: "https://pomertommaso-21.github.io/Baggese/")!
#endif

@main final class Avvio: UIResponder, UIApplicationDelegate {}

final class Scena: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let s = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: s)
        w.rootViewController = Pagina()
        w.makeKeyAndVisible()
        window = w
    }
}

final class Pagina: UIViewController, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    private var guardia: NSKeyValueObservation?
    private var chiara = false
    private var scaricati: [ObjectIdentifier: URL] = [:]
    private let tocco = UIImpactFeedbackGenerator(style: .light)
    private let avviso = UIStackView()

    override var preferredStatusBarStyle: UIStatusBarStyle { chiara ? .lightContent : .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let fondo = UIColor(named: "Fondo")!
        view.backgroundColor = fondo

        let c = WKWebViewConfiguration()
        c.limitsNavigationsToAppBoundDomains = INDIRIZZO.scheme == "https"   // permette all'app di tenere la sua copia senza rete
        c.allowsInlineMediaPlayback = true
        // la vibrazione leggera ai tocchi, che da Safari l'iPhone non concede
        c.userContentController.add(self, name: "tocco")
        c.userContentController.addUserScript(WKUserScript(source: "navigator.vibrate=function(){webkit.messageHandlers.tocco.postMessage(1);return true};", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #if DEBUG
        if let q = ProcessInfo.processInfo.environment["SQUADRA"]?.split(separator: ","), q.count == 2 {
            c.userContentController.addUserScript(WKUserScript(source: "localStorage.setItem('baggese-myteam','\(q[0])');localStorage.setItem('baggese-mygirone','\(q[1])');", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #endif

        web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        // la pagina parte sotto la barra di stato, che prende il colore scelto dall'app (come dall'icona di Safari)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
        guardia = web.observe(\.themeColor) { [weak self] w, _ in
            guard let self, let col = w.themeColor else { return }
            self.coloraBarra(col)
        }
        preparaAvviso()
        apri()
        #if DEBUG
        if let js = ProcessInfo.processInfo.environment["PROVA_JS"] {
            DispatchQueue.main.asyncAfter(deadline: .now() + 7) { self.web.evaluateJavaScript(js) { r, e in NSLog("PROVA %@ %@", "\(r ?? "-")", "\(e?.localizedDescription ?? "ok")") } }
        }
        #endif
    }

    private func apri() {
        avviso.isHidden = true
        web.load(URLRequest(url: INDIRIZZO))
    }

    private func coloraBarra(_ c: UIColor) {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0
        guard c.getRed(&r, green: &g, blue: &b, alpha: nil) else { return }
        chiara = 0.299 * r + 0.587 * g + 0.114 * b < 0.6
        UIView.animate(withDuration: 0.18) { self.view.backgroundColor = c; self.setNeedsStatusBarAppearanceUpdate() }
    }

    // MARK: senza rete, solo se il telefono non ha ancora una copia
    private func preparaAvviso() {
        let t = UILabel(), s = UILabel(), b = UIButton(type: .system)
        t.text = "Non c'è connessione"; t.font = .systemFont(ofSize: 20, weight: .bold)
        s.text = "La prima apertura ha bisogno di internet. Dopo, l'app si apre anche senza."
        s.numberOfLines = 0; s.textAlignment = .center; s.textColor = .secondaryLabel; s.font = .systemFont(ofSize: 16)
        b.setTitle("Riprova", for: .normal); b.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        b.addAction(UIAction { [weak self] _ in self?.apri() }, for: .touchUpInside)
        [t, s, b].forEach(avviso.addArrangedSubview)
        avviso.axis = .vertical; avviso.alignment = .center; avviso.spacing = 10; avviso.isHidden = true
        avviso.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(avviso)
        NSLayoutConstraint.activate([avviso.centerYAnchor.constraint(equalTo: view.centerYAnchor), avviso.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 36), avviso.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -36)])
    }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        let e = e as NSError
        // 102: collegamento passato ad altro (scaricamento, calendario); annullato: non è un errore
        if e.code == NSURLErrorCancelled || (e.domain == "WebKitErrorDomain" && e.code == 102) { return }
        if w.url == nil || w.url?.absoluteString == "about:blank" || w.backForwardList.currentItem == nil { avviso.isHidden = false }
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { apri() }

    // MARK: collegamenti
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler d: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url else { return d(.cancel) }
        if a.shouldPerformDownload { return d(.download) }
        switch u.scheme {
        case "about", "blob", "data": d(.allow)
        case "https", "http": if u.host == INDIRIZZO.host { d(.allow) } else { fuori(u); d(.cancel) }
        default: fuori(u); d(.cancel)
        }
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url { fuori(u) }
        return nil
    }
    private func fuori(_ u: URL) {
        guard u.scheme == "http" || u.scheme == "https" else { return UIApplication.shared.open(u) }   // calendario, telefono, posta
        // prima l'app giusta (Mappe, per esempio), se c'è; altrimenti Safari dentro l'app
        UIApplication.shared.open(u, options: [.universalLinksOnly: true]) { ok in if !ok { self.present(SFSafariViewController(url: u), animated: true) } }
    }

    // MARK: file scaricati: si apre il foglio di condivisione (Foto, File, Calendario)
    func webView(_ w: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse a: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename n: String, completionHandler h: @escaping (URL?) -> Void) {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let u = dir.appendingPathComponent(n)
        scaricati[ObjectIdentifier(d)] = u
        h(u)
    }
    func downloadDidFinish(_ d: WKDownload) {
        guard let u = scaricati.removeValue(forKey: ObjectIdentifier(d)) else { return }
        present(UIActivityViewController(activityItems: [u], applicationActivities: nil), animated: true)
    }

    // MARK: finestre di conferma chieste dalla pagina
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in h() })
        present(a, animated: true)
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Annulla", style: .cancel) { _ in h(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in h(true) })
        present(a, animated: true)
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { tocco.impactOccurred() }
}
