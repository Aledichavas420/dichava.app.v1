// dichava.app, service worker da versão nova. Só mexe nos caches dela.
const CACHE = 'dichava-novo-v12';
const ASSETS = ['./', './css/base.css', './css/app.css', './js/teclado.js', './js/icones.js', './js/motor.js', './js/visual.js', './js/cartas.js', './js/jogos.js', './js/jogos-novos.js', './js/ranking.js', './js/junto.js', './js/brasil.js', './js/campo.js', './js/rede.js', './js/abertura.js','./js/icone.js','./css/abertura.css','./img/dichavaldo.svg', './js/dichavaldo.js', './js/inicio.js', './fontes/bagel.woff2', './fontes/gabarito.woff2', './fontes/figtree.woff2', '../guia-assets/dichavaldo.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('dichava-novo') && k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

// network-first com fallback pro cache (app continua abrindo offline)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;
  // Para navegação/HTML, ignoramos o cache HTTP do navegador (cache:'no-store'),
  // senão o GitHub Pages pode devolver uma versão antiga do index.html mesmo online.
  const isHTML = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');
  const fetchReq = isHTML ? new Request(req.url, { cache: 'no-store' }) : req;
  e.respondWith(
    fetch(fetchReq).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => caches.match(req).then(r => {
      if (r) return r;
      if (req.mode === 'navigate') return caches.match('./');
      return Response.error();
    }))
  );
});

// ── NOTIFICAÇÕES PUSH ──
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) { d = { title: 'dichava.app', body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'dichava.app';
  const opts = {
    body: d.body || '',
    icon: './icones/app-2-192.png',
    badge: './icones/app-2-192.png',
    image: d.image || undefined,
    data: { url: d.url || './' },
    vibrate: [60, 40, 60],
    tag: d.tag || undefined,
    renotify: !!d.tag
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cl => {
      for (const c of cl) { if ('focus' in c) { c.navigate && c.navigate(url); return c.focus(); } }
      return clients.openWindow(url);
    })
  );
});
