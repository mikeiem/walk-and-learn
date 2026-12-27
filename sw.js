// Keeps a copy of the app itself, so it opens without internet. Saved episodes live in the app's own storage.
const STORE = "walk-learn-app", PAGE = self.registration.scope;
self.addEventListener("install", e => e.waitUntil(caches.open(STORE).then(c => c.addAll([PAGE, "icon.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.cache === "no-store") return;
  if (r.mode === "navigate" || u.href === PAGE) e.respondWith(page(r));
  else if (u.pathname.endsWith("/icon.png")) e.respondWith(caches.match("icon.png").then(c => c || fetch(r)));
});
async function page(r) {
  const net = fetch(r).then(async x => { if (x.ok && x.type === "basic" && !x.redirected) (await caches.open(STORE)).put(PAGE, x.clone()); return x; });
  if (r.mode !== "navigate") return net;               // the check for a new version wants the real answer
  net.catch(() => {});
  try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]); }
  catch { return (await caches.match(PAGE)) || net; }
}
