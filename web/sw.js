/* PRIVATE WALLET — funziona anche senza rete dopo la prima apertura */
const CACHE = "private-v2-2026-12-11e";
const SHELL = [
  "./verify.html",
  "./index.html",
  "./styles.css",
  "./composer.css",
  "./app.js",
  "./vendor/qrcode.js",
  "./vendor/glassy-liquid.min.js",
  "./vendor/liquid-glass.js",
  "./manifest.webmanifest",
  "./assets/pay.m4a",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

const FALLBACK = () => new Response("", { status: 504, statusText: "offline" });

/* Safari rifiuta le risposte redirezionate servite dal service worker:
   ricreiamo la risposta per togliere il flag "redirected". */
function clean(res) {
  if (!res) return res;
  if (!res.redirected) return res;
  try {
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });
  } catch (e) {
    return res;
  }
}

function put(req, res) {
  if (!res) return;
  if (!(res.ok || res.type === "opaque")) return;
  const copy = clean(res).clone();
  caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
}

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(async u => {
      try {
        const r = await fetch(new Request(u, { cache: "reload" }));
        if (r && r.ok) {
          const fresh = clean(r);
          await c.put(u, fresh.clone());
        }
      } catch (err) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  /* catalogo CardArt: cache runtime delle immagini delle carte */
  if (url.hostname === "cardart.cc" && /^\/c\/[A-Za-z0-9]+\/download$/.test(url.pathname)) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) {
        fetch(req).then(r => { if (r) put(req, r); }).catch(() => {});
        return hit;
      }
      try {
        const r = await fetch(req);
        if (r) { put(req, r); return clean(r); }
      } catch (err) {}
      return FALLBACK();
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  /* ricerca CardArt: sempre rete, mai cache */
  if (url.pathname === "/api/cardart") {
    e.respondWith(fetch(req).catch(() => FALLBACK()));
    return;
  }

  /* verifica QR: è una pagina a sé, non la shell dell'app */
  if (req.mode === "navigate" && /\/verify\.html$/.test(url.pathname)) {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r && r.ok) { put(req, r.clone()); return clean(r); }
      } catch (err) {}
      const hit = clean(await caches.match(req, { ignoreSearch: true }));
      return hit || FALLBACK();
    })());
    return;
  }

  /* pagina: prima la copia locale, poi aggiorna in secondo piano */
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const hit = clean(await caches.match("./index.html"));
      if (hit) {
        fetch(req).then(r => { if (r && r.ok) put("./index.html", r); }).catch(() => {});
        return hit;
      }
      try {
        const r = await fetch(req);
        if (r && r.ok) { put("./index.html", r); return clean(r); }
        return clean(r) || FALLBACK();
      } catch (err) {
        return FALLBACK();
      }
    })());
    return;
  }

  /* file: prima la copia locale, poi aggiorna in secondo piano */
  e.respondWith((async () => {
    const hit = clean(await caches.match(req));
    if (hit) {
      fetch(req).then(r => { if (r && r.ok) put(req, r); }).catch(() => {});
      return hit;
    }
    try {
      const r = await fetch(req);
      if (r && r.ok) { put(req, r); return clean(r); }
      return clean(r) || FALLBACK();
    } catch (err) {
      return FALLBACK();
    }
  })());
});
