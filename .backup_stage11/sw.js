/**
 * JobReady Service Worker
 * Network-only strategy to ensure fresh content daily.
 */

const CACHE_NAME = 'jobready-v1';

// Install event - just skip waiting to activate immediately
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

// Activate event - clean up any old caches if they exist
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    return caches.delete(cacheName);
                })
            );
        })
    );
    return self.clients.claim();
});

// Fetch event - Network only strategy
// We do NOT cache anything here as per user request for daily updates.
self.addEventListener('fetch', (event) => {
    // Check if the request is for a resource on our origin
    if (event.request.url.startsWith(self.location.origin)) {
        event.respondWith(
            fetch(event.request).catch(() => {
                // If network fails, we don't have a cache to fall back on
                // This satisfies the "don't cache" requirement
                return caches.match(event.request);
            })
        );
    }
});
