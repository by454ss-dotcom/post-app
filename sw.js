// 電波が無くてもアプリの画面を開けるように、画面だけを iPhone に残す。
// 電波があるときは、いつも新しい画面を先に取りに行く（古い画面が残らないようにするため）。
// 投稿の中身（d/ の下。鍵のかかった物）はここでは扱わない。index.html が自分で残す。
"use strict";
const NOKOSHI = "ip_gamen_v1";
const GAMEN = ["./", "manifest.webmanifest", "icon-180.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NOKOSHI)
    .then((c) => Promise.all(GAMEN.map((g) => fetch(g, { cache: "no-store" }).then((r) => (r.ok ? c.put(g, r) : null)).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

async function atarashii(req) {
  const c = await caches.open(NOKOSHI);
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 6000);
  try {
    const r = await fetch(req.url, { cache: "no-store", signal: ac.signal, credentials: "same-origin" });
    if (r.ok) { c.put(req.mode === "navigate" ? "./" : req.url, r.clone()); return r; }
    return (await mae(c, req)) || r;
  } catch (e) {
    return (await mae(c, req)) || Response.error();
  } finally { clearTimeout(t); }
}
const mae = (c, req) => (req.mode === "navigate" ? c.match("./") : c.match(req, { ignoreSearch: true }));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin || u.pathname.includes("/d/")) return;
  e.respondWith(atarashii(e.request));
});
