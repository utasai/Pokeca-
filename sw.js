/* ポケモンカード管理アプリ Service Worker（PWA・オフライン対応） */
const CACHE_NAME = "pokeca-cache-v28";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./style.css?v=11",
  "./app.js?v=28",
  "./battle.js?v=59",
  "./icon.png",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => Promise.resolve()))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }
  // 同一オリジンのみキャッシュ対象（Gemini API等の外部通信は素通し）
  if (url.origin !== self.location.origin) return;

  // Network-First：オンライン時は最新を取得してキャッシュ更新、オフライン時はキャッシュを返す
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const cloned = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, cloned)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      }))
  );
});
