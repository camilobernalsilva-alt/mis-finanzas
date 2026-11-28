/* Service worker de Mis Finanzas.
   Solo guarda el cascarón de la app (index, manifest, íconos) para que abra rápido.
   Nunca intercepta las llamadas a Apps Script (otro dominio): los datos no se guardan en el teléfono. */
const CACHE = 'mis-finanzas-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return; // POST y otros dominios: directo a la red
  // Primero la red (así los cambios publicados en GitHub llegan de una); si no hay señal, lo guardado.
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r).then(x => x || (r.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
