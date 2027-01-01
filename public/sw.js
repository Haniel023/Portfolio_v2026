// Only shows a friendly page when there is no connection. Pages and data are
// never stored, so the site and the studio are always up to date.
const CACHE = "offline-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(new Request(OFFLINE, { cache: "reload" }))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  // "no-cache" checks with the server every time. Otherwise the browser may
  // answer with an old copy, such as the "not found" page of a new post.
  event.respondWith(fetch(event.request, { cache: "no-cache" }).catch(() => caches.match(OFFLINE)));
});
