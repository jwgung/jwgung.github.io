// 오프라인 실행: 첫 방문 때 게임 파일을 모두 저장한다.
// VERSION은 tools/build.py가 파일 내용의 해시로 바꾼다.
const VERSION = "10b8b0346f";
const PREFIX = "plate-calendar-", CACHE = PREFIX + VERSION;
const FILES = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "fonts/title-latin.woff2", "fonts/title-ko.woff2", "fonts/text-latin.woff2", "fonts/text-ko.woff2", "fonts/bold-latin.woff2", "fonts/bold-ko.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // 같은 도메인의 다른 앱 캐시는 건드리지 않는다
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") return e.respondWith(page(r));
  e.respondWith(caches.match(r, { cacheName: CACHE, ignoreSearch: true }).then(m => m || fetch(r)));
});
// 화면: 온라인이면 최신 버전, 3초 안에 응답이 없거나 오프라인이면 저장된 버전
async function page(r) {
  const c = await caches.open(CACHE), saved = await c.match("./");
  const net = fetch(r.url, { cache: "no-cache" }).then(async res => {
    if (res.ok && new URL(res.url).pathname === new URL("./", location.href).pathname) await c.put("./", res.clone());
    return res;
  });
  if (!saved) return net;
  net.catch(() => {});
  return Promise.race([net.then(res => res.ok ? res : saved), new Promise(ok => setTimeout(ok, 3000, saved))]).catch(() => saved);
}
