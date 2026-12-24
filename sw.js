/* MASK-ON Offline-First Service Worker
 * Pre-caches the entire playbook app, game data, and local PDF runtime so it
 * works 100% offline at the table while seamlessly picking up updates when online.
 */
const CACHE_NAME = 'mask-on-pwa-v1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './masks_game_data.json',
  './app.js',
  './constants.js',
  './data.js',
  './state.js',
  './mechanics.js',
  './roll.js',
  './utils.js',
  './character-library.js',
  './character-pdf.js',
  './local-reference.js',
  './move-summaries.js',
  './playbook-sheet.js',
  './sheet-moves.js',
  './ui/character-builder.js',
  './ui/context.js',
  './ui/gm-tools.js',
  './ui/playbook-spotlight.js',
  './ui/rules-reference.js',
  './vendor/pdf/pdf-lib.min.js',
  './vendor/pdf/fontkit.umd.min.js',
  './vendor/pdf/DejaVuSans.ttf',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback: always gets fresh GitHub Pages updates
  // when online, and runs 100% offline from cache at the game table.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Offline — resource not cached.', {
          status: 503,
          statusText: 'Service Unavailable',
        });
      }),
  );
});
