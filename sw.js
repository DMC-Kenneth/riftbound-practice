/* 符文戰場練習 — offline cache (GitHub Pages project site).
   Lives at the site root, so its scope covers the whole game under
   the /riftbound-practice/ subpath. Precaches the shell; card art
   (atlases) is cached at runtime as it is viewed. */
const CACHE = "riftbound-practice-v1.2-beta";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/hero.webp",
  "./assets/three.min.js",
  "./assets/peerjs.min.js",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new URL(u, self.location.href).href)))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts / PeerJS signalling: straight to network

  if (req.mode === "navigate") {
    // Fresh page when online, cached shell when offline.
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(new URL("./index.html", self.location.href).href)))
    );
    return;
  }

  // Static assets + card art: cache-first, fill cache in background.
  e.respondWith(
    caches.match(req).then((hit) => {
      const fill = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || fill;
    })
  );
});
