// 오프라인 실행: 첫 방문 때 게임 파일을 모두 저장한다. V는 tools/deploy.sh가 파일 내용의 해시로 바꾼다
const V = "c06f86fd", PREFIX = "rolling-hedgehogs-", CACHE = PREFIX + V, Q = "?v=" + V;
const FILES = ["engine.js" + Q, "puzzles.js" + Q, "draw.js" + Q, "game.js" + Q, "hogs.webp" + Q, "mom.webp" + Q, "manifest.webmanifest", "icons/icon-192.png",
  "fonts/title-latin.woff2" + Q, "fonts/title-ko.woff2" + Q, "fonts/text-latin.woff2" + Q, "fonts/text-ko.woff2" + Q, "fonts/bold-latin.woff2" + Q, "fonts/bold-ko.woff2" + Q];

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), page = await fetch("./", { cache: "reload" });
  // 배포 도중 이전 화면을 받으면 설치를 멈추고 다음 방문 때 다시 받는다
  if (!page.ok || !(await page.clone().text()).includes("game.js" + Q)) throw new Error("version");
  await c.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  await c.put("./", page);
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => {
  // 같은 도메인의 다른 앱 캐시는 건드리지 않는다
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") { if (u.pathname === new URL("./", location.href).pathname) e.respondWith(page(r)); return; }
  e.respondWith(caches.match(r, { cacheName: CACHE }).then(m => m || fetch(r)));
});
// 화면: 온라인이면 최신 버전, 3초 안에 응답이 없거나 오프라인이면 저장된 버전
async function page(r) {
  const saved = await caches.match("./", { cacheName: CACHE }), net = fetch(r.url, { cache: "no-cache" });
  if (!saved) return net;
  net.catch(() => {});
  return Promise.race([net.then(res => res.ok ? res : saved), new Promise(ok => setTimeout(ok, 3000, saved))]).catch(() => saved);
}
