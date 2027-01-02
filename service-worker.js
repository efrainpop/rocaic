// App instalable (PWA) de ROCA Inmobiliaria & Constructora, Popayán, Cauca.
// Rutas relativas: sirve igual en GitHub Pages (/rocaic/) y en Netlify (raíz).
// Al publicar cambios importantes, sube la versión de la caché.
const CACHE = 'rocaic-2027-01-02-v23';

const APP_SHELL = [
  './',
  'index.html',
  'styles.css',
  'site.js',
  'inmuebles.js',
  'supabase-config.js',
  'supabase-adapter.js',
  'portal.js',
  'media.js',
  'visita-virtual.js',
  'simulador.html',
  'simulador.css',
  'simulador.js',
  'barrios-popayan.js',
  'datos-simulados.js',
  'datos-propios-roca.js',
  // Solo la portada del video (liviana). El MP4 NO va en caché:
  // pesa varios MB y se descarga solo al tocar play.
  'media/roca-arriendos-portada.jpg',
  'manifest.webmanifest',
  'icons.svg',
  'fonts/bricolage-grotesque.woff2',
  'fonts/dm-sans.woff2',
  'img/logo-roca.png',
  'img/portada.webp',
  'img/favicon-roca.png',
  'img/icono-192.png',
  'img/icono-512.png',
  'img/foto-pendiente-casa.webp',
  'img/foto-pendiente-apartamento.webp',
  'img/foto-pendiente-lote.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Los videos nunca se guardan en caché (pesan mucho).
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;

  const isHTML = request.mode === 'navigate'
    || (request.headers.get('accept') || '').includes('text/html');

  if (isHTML) {
    // Network-first: la página siempre fresca; sin internet, la copia guardada.
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            // Cada HTML bajo su propia ruta: el simulador no debe
            // sobrescribir la portada guardada para uso sin internet.
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('index.html', { ignoreSearch: true })))
    );
    return;
  }

  // Cache-first para estáticos (css, js, imágenes, fuentes).
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
