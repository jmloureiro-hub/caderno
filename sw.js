/* Service worker del Cuaderno de aula.
   Solo guarda en caché los archivos de la propia app para que funcione sin conexión.
   No toca los datos del alumnado (están en IndexedDB y nunca pasan por aquí). */
const CACHE = 'cuaderno-1.12';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // red primero (para recibir actualizaciones), con la copia en caché si no hay conexión
    const red = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return res; });
    const limite = new Promise((_, rej) => setTimeout(() => rej(new Error('lento')), 3500));
    e.respondWith(Promise.race([red, limite]).catch(() => caches.match('./index.html').then(m => m || red)));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
