// Gör att appen startar även utan internet. Böckerna själva cachas av Firestore.
const PREFIX = "bibliotek-";
const CACHE = PREFIX + "u43";
const SHELL = ["./", "./index.html", "./app.js?v=43", "./tips.js", "./firebase-config.js", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
const CDN_HOSTS = ["cdnjs.cloudflare.com", "www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

// Bara appens egna gamla cachar: andra appar på samma domän (Mauritzberg) har sina egna.
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !CDN_HOSTS.includes(url.hostname)) return;
  if (sameOrigin) {
    // Nätet först, så att uppdateringar syns direkt; cachen när du är offline.
    // no-cache: fråga alltid servern om filen är ändrad. Annars kan webbläsaren ge en upp till 10 minuter gammal app.js
    // till en ny index.html, och då startar appen inte (hände med uppdatering 41).
    e.respondWith(
      fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" })
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
  } else {
    // Bibliotek från CDN ändras inte: cachen först.
    e.respondWith(
      caches.match(req).then((r) => r || fetch(req).then((res) => {
        const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res;
      }))
    );
  }
});
