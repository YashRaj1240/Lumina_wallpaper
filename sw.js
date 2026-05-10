const CACHE_NAME = 'lumina-v1';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './icon.svg',
    'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', event => {
    // Only cache GET requests, ignore API calls to Pexels
    if (event.request.method !== 'GET' || event.request.url.includes('api.pexels.com')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
        .then(response => response || fetch(event.request))
    );
});
