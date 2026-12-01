// Gump: работает без интернета. Сначала сеть, при её отсутствии — сохранённая копия.
const CACHE = "gump-v3";
const FILES = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "gump-voice.wav"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) {
      const copy = r.clone();
      e.waitUntil(caches.open(CACHE).then(cache => cache.put(e.request, copy)).catch(() => {}));
    }
    return r;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request);
    if (saved) return saved;
    if (e.request.mode === "navigate") return (await cache.match("index.html")) || Response.error();
    return Response.error();
  }));
});
