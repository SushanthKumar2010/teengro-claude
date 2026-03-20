const CACHE_NAME = 'teengro-v6';

const ASSETS = [
  '/',
  '/index.html',
  '/about.html',
  '/dashboard.html',
  '/founder.html',
  '/help.html',
  '/login.html',
  '/signup.html',
  '/reset-password.html',
  '/offline.html',
  '/privacy.html',
  '/styles.css',
  '/script.js',
  '/manifest.json',
  '/favicon.ico',
  '/logo.png',
  '/logo-dark.png',
  '/logo-light.png',
  '/icon-48.png',
  '/icon-72.png',
  '/icon-96.png',
  '/icon-128.png',
  '/icon-192.png',
  '/icon-256.png',
  '/icon-512.png',
  '/index-mobile.png',
  '/dashboard-mobile.png',
  '/profile.png',
  '/index.png',
  '/dashboard.png'
];

const OFFLINE_PAGE = '/offline.html';

// Install: cache all assets
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: remove old caches
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) { return key !== CACHE_NAME; })
            .map(function(key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

// Fetch: serve from cache, fall back to network, then offline page
self.addEventListener('fetch', function(event) {
  // Skip non-GET and cross-origin requests (Supabase, Google Fonts, Analytics, CDN)
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(function(cached) {
      if (cached) return cached;

      return fetch(event.request).then(function(response) {
        // Only cache valid same-origin responses
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(event.request, clone);
        });
        return response;
      });
    }).catch(function() {
      // Show offline page when user has no connection
      if (event.request.destination === 'document') {
        return caches.match(OFFLINE_PAGE);
      }
    })
  );
});
