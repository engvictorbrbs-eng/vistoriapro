// VistoriaPRO — Service Worker
// Versão: atualizar este número quando mudar o app
const CACHE_NAME = 'vistoriapro-v1';

// Arquivos para guardar offline
const ARQUIVOS = [
  './vistoria-app.html',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&display=swap'
];

// Instala e faz cache dos arquivos principais
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ARQUIVOS).catch(err => {
        console.log('Cache parcial (fontes podem falhar offline):', err);
      });
    })
  );
  self.skipWaiting();
});

// Ativa e limpa caches antigos
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Intercepta requisições — tenta rede primeiro, cai no cache
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Salva cópia fresca no cache
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => {
        // Sem internet — serve do cache
        return caches.match(event.request).then(cached => {
          if (cached) return cached;
          // Fallback: retorna o app principal
          return caches.match('./vistoria-app.html');
        });
      })
  );
});
