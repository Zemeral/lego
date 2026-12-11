// App shell: network first (always fresh), fallback to cache offline.
// Part/set images: cache first, so a loaded set works without internet at the Lego table.
const SHELL = "shell-v1", IMG = "img-v1";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); self.skipWaiting() });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname.endsWith("rebrickable.com") && u.pathname.startsWith("/media/") || u.hostname.includes("brickognize")) {
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request, { mode: "no-cors" });
      c.put(e.request, r.clone());
      return r;
    }));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(SHELL).then(c => c.put(e.request, k)); return r })
      .catch(() => caches.match(e.request)));
  }
});
