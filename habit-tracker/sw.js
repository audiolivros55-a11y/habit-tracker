const CACHE_NAME = 'habit-tracker-v1';  
const ASSETS_TO_CACHE = [  
    '/',  
    '/index.html',  
    '/manifest.json',  
    '/icons/icon-192.png',  
    '/icons/icon-512.png',  
    'https://cdn.jsdelivr.net/npm/chart.js'  
];  
  
// Instalar - cachear arquivos  
self.addEventListener('install', function(event) {  
    event.waitUntil(  
        caches.open(CACHE_NAME).then(function(cache) {  
            console.log('Cache aberto');  
            return cache.addAll(ASSETS_TO_CACHE);  
        })  
    );  
    self.skipWaiting();  
});  
  
// Ativar - limpar caches antigos  
self.addEventListener('activate', function(event) {  
    event.waitUntil(  
        caches.keys().then(function(cacheNames) {  
            return Promise.all(  
                cacheNames.map(function(cacheName) {  
                    if (cacheName !== CACHE_NAME) {  
                        return caches.delete(cacheName);  
                    }  
                })  
            );  
        })  
    );  
    self.clients.claim();  
});  
  
// Fetch - servir do cache, fallback para rede  
self.addEventListener('fetch', function(event) {  
    event.respondWith(  
        caches.match(event.request).then(function(response) {  
            if (response) {  
                return response;  
            }  
            return fetch(event.request).then(function(response) {  
                if (!response || response.status !== 200 || response.type !== 'basic') {  
                    return response;  
                }  
                var responseToCache = response.clone();  
                caches.open(CACHE_NAME).then(function(cache) {  
                    cache.put(event.request, responseToCache);  
                });  
                return response;  
            }).catch(function() {  
                // Offline fallback  
                if (event.request.destination === 'document') {  
                    return caches.match('/index.html');  
                }  
            });  
        })  
    );  
});  