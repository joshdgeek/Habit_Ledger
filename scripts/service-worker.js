
const CACHE_NAME = 'habit-ledger-v2';

const CORE_ASSETS = [
    './',
    './index.html'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CORE_ASSETS))
    );

    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Let external requests go directly to the network.
    if (url.origin !== self.location.origin) return;

    const isNavigation = request.mode === 'navigate';

    const isStaticAsset = [
        'script',
        'style',
        'image',
        'font'
    ].includes(request.destination);

    // Don't intercept unrelated requests.
    if (!isNavigation && !isStaticAsset) return;

    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            try {
                // Always try the network first.
                const response = await fetch(request);

                if (response.ok && response.type === 'basic') {
                    event.waitUntil(
                        cache.put(request, response.clone())
                    );
                }

                return response;

            } catch (error) {
                // Use cached files when offline.
                const cached = await cache.match(request);

                if (cached) return cached;

                // Last resort for offline page navigation.
                if (isNavigation) {
                    return await cache.match('./index.html');
                }

                return new Response('Offline', {
                    status: 503,
                    statusText: 'Offline'
                });
            }
        })()
    );
});
