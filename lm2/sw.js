/* Language Master — service worker: abre offline e busca a versão nova quando há internet */
const CACHE = "lm-v5.1.0";
const AUDIO = "lm-audio";          // gravações e músicas: ficam guardadas entre as versões do app
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.endsWith(".mp3")) {
    e.respondWith(som(req));
  } else if (url.origin === location.origin) {
    // rede primeiro (pega atualização), cache se estiver offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
  }
});
/* áudio: primeiro o guardado (toca na hora e sem internet). O player pede "pedaços" (Range), que o cache não guarda:
   por isso busca o arquivo inteiro e corta o pedaço aqui. */
async function som(req) {
  const c = await caches.open(AUDIO);
  let r = await c.match(req.url);
  if (!r) { r = await fetch(req.url); if (r.status === 200) await c.put(req.url, r.clone()).catch(() => {}); }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m || r.status !== 200) return r;
  const b = await r.arrayBuffer(), i = +m[1], f = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  if (i >= b.byteLength) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + b.byteLength } });
  return new Response(b.slice(i, f + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": String(f - i + 1), "Content-Range": `bytes ${i}-${f}/${b.byteLength}` } });
}
