// Q8 · PWA: het spel werkt ook als app op het beginscherm, en blijft speelbaar met een slechte verbinding.
// Code en pagina: eerst het netwerk (zo komt elke nieuwe versie meteen binnen), de kopie alleen als er geen netwerk is.
// Modellen, iconen, three.js en lettertypes: eerst de kopie (die veranderen niet).
const V = "akte-v1", KEEP = /\/assets\/|cdn\.jsdelivr\.net\/npm\/three@0\.160\.0|fonts\.(googleapis|gstatic)\.com/;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(["./", "./index.html", "./css/style.css", "./js/game.js"]).catch(() => { }))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = r.url; if (!u.startsWith("http")) return;
  if (KEEP.test(u)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  if (new URL(u).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(hit => hit || caches.match("./index.html"))));
});
