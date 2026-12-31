// Guarda o jogo no aparelho: da segunda vez em diante ele abre sem baixar de novo, ate sem internet.
// VERSAO muda a cada montagem; a guarda antiga e apagada quando a nova assume.
const GUARDA = 'drakion-bd7e45e2329f';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('drakion-') && k !== GUARDA) await caches.delete(k);
  await self.clients.claim();
})()));
const por = async (r, resp) => { try { const c = await caches.open(GUARDA); await c.put(r, resp); } catch (_) { /* sem espaco: segue so pela rede */ } };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { // a pagina: rede primeiro, para receber a versao nova
    e.respondWith((async () => {
      try { const n = await fetch(r); if (n.ok) e.waitUntil(por('./', n.clone())); return n; }
      catch (_) { return (await caches.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => { // o resto traz ?v=versao no nome: guardado vale para sempre
    const g = await caches.match(r); if (g) return g;
    const n = await fetch(r); if (n.ok && n.status === 200) e.waitUntil(por(r, n.clone())); return n;
  })());
});
