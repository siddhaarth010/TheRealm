const CACHE_NAME = 'realm-pwa-cache-v2';

// Add any static assets we want to pre-cache
const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/realm-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // We only want to intercept GET requests.
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // IMMEDIATELY bypass service worker for Next.js internal, HMR, and API requests
  if (
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('hot-update') ||
    url.pathname.endsWith('.rsc')
  ) {
    return;
  }

  // For V1 PWA, we'll try network first, then fallback to cache if offline.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // If valid response, clone it and cache it for future offline use.
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            if (!event.request.url.startsWith('chrome-extension')) {
              cache.put(event.request, responseToCache);
            }
          });
        }
        return response;
      })
      .catch(() => {
        // If network fails (offline), return the cached version
        return caches.match(event.request);
      })
  );
});
