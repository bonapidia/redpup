// RedPup offline helper: keeps a copy of the game so solo play works without internet.
const CACHE = "redpup-v1";
const CORE = ["/", "/favicon.png", "/favicon-32.png", "/apple-touch-icon.png", "/site.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/music/")) return;
  if (r.mode === "navigate") {
    // always try the newest game first; use the saved copy only when offline
    e.respondWith(fetch(r).then(res => { if (res.ok && u.pathname === "/") caches.open(CACHE).then(c => c.put("/", res.clone())); return res; })
      .catch(() => caches.match("/")));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
