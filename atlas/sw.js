/* World History – service worker (offline).
   __V__ = versiunea build-ului (pusă de web.yml), __M__ = amprenta hărților. */
const V = "__V__", M = "__M__";
const SHELL = "wh-shell-" + V, MAPS = "wh-maps-" + M, DATA = "wh-data", EXT = "wh-ext";
const CORE = ["./", "index.html", "app.js", "ro_names.js", "ro_polities.js", "manifest.webmanifest", "icon-v2-192.png", "icon-v2-512.png",
  "lib/d3.min.js", "lib/topojson-client.min.js", "fonts/fraunces-latin-wght-normal.woff2", "fonts/fraunces-latin-ext-wght-normal.woff2",
  "fonts/inter-latin-wght-normal.woff2", "fonts/inter-latin-ext-wght-normal.woff2",
  "data/core.json", "data/manifest.json", "data/physical.json", "data/polity_ro.json", "maps/land.json", "maps/clio/index.json"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // un fișier lipsă nu trebuie să blocheze instalarea
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if ((k.startsWith("wh-shell-") && k !== SHELL) || (k.startsWith("wh-maps-") && k !== MAPS)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

async function put(name, req, res) {
  if (res && (res.ok || res.type === "opaque")) { try { await (await caches.open(name)).put(req, res.clone()) } catch (e) {} }
  return res;
}
// cache întâi (hărți, fonturi, biblioteci)
async function cacheFirst(name, req) {
  const hit = await caches.match(req, { cacheName: name });
  if (hit) return hit;
  return put(name, req, await fetch(req));
}
// din cache imediat, reîmprospătat în fundal (date, pachete, Wikipedia)
async function swr(name, req, trim) {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) { c.put(req, r.clone()); if (trim) trimCache(name, trim) } return r }).catch(() => null);
  if (hit) return hit;
  const r = await net;
  return r || Response.error();
}
// rețea întâi, cu cache ca rezervă (cod și pagină: mereu versiunea nouă când ești online)
async function netFirst(req) {
  try { return await put(SHELL, req, await fetch(req)) }
  catch (e) {
    const hit = await caches.match(req, { cacheName: SHELL });
    if (hit) return hit;
    // pagina de rezervă doar pentru navigare; un script/JSON lipsă trebuie să dea eroare, nu HTML cu 200
    if (req.mode === "navigate") { const idx = await caches.match("index.html", { cacheName: SHELL }); if (idx) return idx }
    return Response.error();
  }
}
async function trimCache(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (u.pathname.startsWith("/api/") || u.pathname.endsWith("version.txt")) return;
    const p = u.pathname;
    if (r.mode === "navigate" || /\.(js|html|webmanifest)$/.test(p) || p.endsWith("/")) return e.respondWith(netFirst(r));
    if (p.includes("/maps/")) return e.respondWith(cacheFirst(MAPS, r));
    if (p.includes("/packs/") || p.includes("/data/")) return e.respondWith(swr(DATA, r));
    return e.respondWith(cacheFirst(SHELL, r));
  }
  if (/(^|\.)(wikipedia|wikimedia)\.org$/.test(u.hostname)) return e.respondWith(swr(EXT, r, 400));
});
