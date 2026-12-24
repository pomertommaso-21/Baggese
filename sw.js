/* Baggese app: tiene una copia dell'app sul telefono.
   - pagina: subito la copia salvata (niente attesa), la versione nuova si scarica intanto
     e se arriva mentre c'e' ancora la schermata d'avvio l'app la usa subito
   - dati: si mostra subito la copia salvata e intanto si scarica quella nuova
   - stemmi, font, icone: dalla copia salvata
   - richieste con ?r= (controllo dei dati nuovi): passano dalla rete ma con l'"impronta" del file,
     quindi se non e' cambiato niente il server risponde "uguale" e non si riscarica nulla
   - richieste con ?t= e ?v=: sempre dalla rete */
var C = "baggese-v6";   /* v6: copia ripulita (alcuni stemmi salvati male non si vedevano) */
var CORE = ["./", "index.html", "data.json", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png",
  /* Archivo e' il carattere del telefono, gli altri quattro servono alle immagini da condividere; quelli del computer si salvano quando servono */
  "Archivo.woff2", "Inter-Medium.woff2", "Inter-SemiBold.woff2", "Inter-Bold.woff2", "InterDisplay-ExtraBold.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.searchParams.has("t") || u.searchParams.has("v") || u.searchParams.has("r") || /\.ics$/.test(u.pathname)) return; // dalla rete
  var key = r.mode === "navigate" ? new Request(u.origin + u.pathname) : r;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(key, { ignoreSearch: true }).then(function (hit) {
      if (hit && /\.woff2?$/.test(u.pathname)) return hit;   /* i caratteri non cambiano mai: se ci sono gia' non si richiedono */
      /* si salva solo un file arrivato per intero: se lo scaricamento si interrompe, la copia vecchia resta com'era */
      var salva = null;
      var net = fetch(r).then(function (res) {
        if (res && res.ok) { var cp = res.clone(); salva = cp.blob().then(function (b) { return c.put(key, new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers })); }).catch(function () {}); }
        return res; });
      e.waitUntil(net.then(function () { return salva; }).catch(function () {}));
      if (hit) return hit;
      return net;
    });
  }));
});
