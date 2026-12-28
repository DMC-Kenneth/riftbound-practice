/* 符文戰場練習 — offline cache (GitHub Pages project site).
   Lives at the site root, so its scope covers the whole game under
   the /riftbound-practice/ subpath. Assets live in the repo as base64
   text files (assets-src/*.b64); the page loader decodes them to Blob
   URLs. This worker precaches the shell + .b64 payloads, serves .b64
   cache-first at runtime, and also answers any direct assets/* request
   (e.g. browser-fetched icons) by decoding the matching .b64. */
const CACHE = "riftbound-practice-v2.0e-godot-release";
const SHELL = [
  "./",
  "./index.html",
  "./legacy.html",
  "./dist/index.html",
  "./dist/ui.css?rev=v20e",
  "./dist/art-recovery.js?rev=v20a",
  "./dist/tutorial.css?rev=v20a",
  "./dist/sanctum.css?rev=v20a",
  "./dist/godot-native.css?rev=v20a",
  "./dist/godot-native.js?rev=v20e",
  "./dist/godot-ui.html?rev=v20e",
  "./dist/sanctum-ui.pck?rev=v20a",
  "./dist/royal/legends-wide.webp?rev=v20a",
  "./dist/royal/legends-tall.webp?rev=v20a",
  "./dist/royal/title-mark.png",
  "./dist/royal/wash.svg?rev=cobalt23",
  "./dist/royal/render.js?rev=v20a",
  "./dist/royal/panels.js?rev=v20a",
  "./dist/royal/layout.json?rev=v20a",
  "./dist/royal/skin.json?rev=v20a",
  "./dist/art/hero.webp",
  "./dist/art/season-spirit.webp",
  "./dist/art/season-unleashed.webp",
  "./dist/forge.pck?rev=v20a",
  "./dist/royal/dojo.webp",
  "./dist/royal/summit.webp",
  "./dist/tutorial.js?rev=v20a",
  "./dist/royal/yi.webp",
  "./dist/royal/garen.webp",
  "./dist/royal/Sans.otf",
  "./dist/royal/Serif.otf",
  "./dist/app.js?rev=v20e",
  "./dist/release.js?rev=v20a",
  "./dist/forge.js?rev=responsive5",
  "./dist/kernel.bin",
  "./dist/mulligan.js?rev=v20a",
  "./dist/royal/motion.js?rev=v20a",
  "./dist/duel.js?rev=v20e",
  "./dist/correct.js?rev=v20a",
  "./dist/live-rules.css?rev=v20a",
  "./dist/runtime/index.html?rev=v20e",
  "./dist/runtime/original.js?rev=v20d",
  "./dist/runtime/bridge.js?rev=v20e",
  "./dist/art/icon-192.png?rev=icon1",
  "./dist/art/icon-192.png",
  "./dist/builder.css?rev=runeqty1",
  "./dist/orientation.css?rev=responsive5",
  "./dist/online.css?rev=net2",
  "./dist/correct.css?rev=appeal1",
  "./dist/db.js?rev=v20a",
  "./dist/catalog.js?rev=v20a",
  "./dist/builder.js?rev=v20a",
  "./dist/variants.js?rev=var1",
  "./dist/announce.js?rev=v20e",
  "./dist/runes.js?rev=arcane5",
  "./dist/audio.js?rev=v20e",
  "./dist/peerjs.min.js?rev=net1",
  "./dist/online.js?rev=v20e",
  "./dist/stats.js?rev=stats1",
  "./dist/runtime/original.css?rev=v20e",
  "./dist/runtime/bridge.css?rev=v20e",
  "./dist/runtime/preparation.js?rev=v20a",
  "./dist/runtime/tut-art.js?rev=vn1",
  "./manifest.webmanifest",
  "./assets-src/hero.webp.b64",
  "./assets-src/three.min.js.b64",
  "./assets-src/peerjs.min.js.b64",
  "./assets-src/icon-192.png.b64",
  "./assets-src/icon-512.png.b64",
  "./assets-src/icon-maskable-512.png.b64",
  "./assets-src/apple-touch-icon.png.b64",
  "./assets-src/favicon-64.png.b64"
];
const MIME = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  svg: "image/svg+xml",
  js: "text/javascript"
};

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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("riftbound-practice-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function assetResponse(name) {
  const b64Url = new URL("./assets-src/" + name + ".b64", self.location.href).href;
  let res = await caches.match(b64Url);
  if (!res) {
    res = await fetch(b64Url);
    if (!res.ok) return res;
    const cache = await caches.open(CACHE);
    cache.put(b64Url, res.clone());
  }
  const text = await res.text();
  const bin = atob(text.replace(/\s+/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ext = name.split(".").pop().toLowerCase();
  return new Response(bytes, {
    headers: {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return; // fonts / PeerJS signalling: straight to network

  // Direct assets/* request (icons fetched by the browser, any missed
  // reference): decode the matching assets-src/*.b64. Note /assets-src/
  // does not match this pattern.
  const assetMatch = url.pathname.match(/\/assets\/([^/]+)$/);
  if (assetMatch) {
    e.respondWith(assetResponse(assetMatch[1]).catch(() => fetch(req)));
    return;
  }

  if (req.mode === "navigate") {
    // Fresh page when online, cached shell when offline.
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (!res.ok) return res;
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(new URL(url.pathname.endsWith("/legacy.html") ? "./legacy.html" : "./index.html", self.location.href).href)))
    );
    return;
  }

  // Static assets + card art (.b64 payloads): cache-first, fill in background.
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
