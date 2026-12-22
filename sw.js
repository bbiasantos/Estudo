/* Rede primeiro, cache como reserva. Mude a versão ao publicar uma atualização grande. */
const CACHE = 'estudo-diario-v3';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];
const FONTES = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('estudo-diario-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const fonte = FONTES.includes(url.hostname);
  if (req.method !== 'GET' || req.headers.has('range') || (url.origin !== location.origin && !fonte)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      // endereços com ?code=... (volta do Spotify) nunca vão para o cache
      if ((res.ok || res.type === 'opaque') && (fonte || !url.search)) cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const salvo = await cache.match(req, { ignoreSearch: !fonte });
      if (salvo) return salvo;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
