/* Service worker for the ETCP Arena Rigging study app.
   Cache-first app shell with runtime caching for everything fetched later.
   Registration is guarded in app.js: this file only loads over http(s), never file://. */
const CACHE = "etcp-arena-study-v79";
const ASSETS = [ "knots/bowline.png", "knots/clove-hitch.png", "knots/barrel-knot.png", "knots/figure-8.png", "knots/sheet-bend.png", "knots/pipe-hitch.png", "knots/q1.png", "knots/q2.png", "knots/floor-marks.png",
  "index.html",
  "app.js",
  "data.js",
  "signoff.js",
  "diagrams.js",
  "reviewer-checklist.html",
  "completion-summary.html",
  "styles.css",
  "tokens.css",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png",
  "favicon.ico",
  "apple-touch-icon.png",
  "data/standards.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isNavigation = event.request.mode === "navigate" ||
    url.pathname.endsWith("index.html") || url.pathname.endsWith("/");
  if (isNavigation) {
    // Online: always fetch the latest page files so updates are never stale.
    // Offline: fall back to the cached shell.
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return resp;
        })
        // Offline: the cached copy of this page (summary, checklist...), else the app shell.
        .catch(() => caches.match(event.request, { ignoreSearch: true })
          .then((hit) => hit || caches.match("index.html")))
    );
    return;
  }
  event.respondWith(
    // The page asks for versioned files (app.js?v=48); the precache stores app.js.
    // ignoreSearch lets those match, so the app works offline from the very first visit.
    caches.match(event.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(event.request)
        .then((resp) => {
          if (resp && resp.ok && url.origin === location.origin) {
            const copy = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return resp;
        })
        // Never answer a script or image request with the HTML page.
        .catch(() => Response.error());
    })
  );
});
