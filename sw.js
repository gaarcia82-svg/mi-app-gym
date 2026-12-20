// ============================================================================
// SW.JS - Service Worker de MiAppGym v6
// Función: Guarda los archivos de diseño/código para que la app abra rápido
// y sin internet, pero SIEMPRE deja pasar libremente los datos de Firebase.
// ============================================================================

const CACHE_NAME = 'miappgym-v10-ciclo';
const ASSETS = [
  './',
  './index.html',
  './estilos.css',
  './datos.js',
  './app.js',
  './bjj.js',
  './mente_extra.js',
  './fascia_datos.js',
  './fascia.js',
  './turnos.js',
  './privado.js',
  './intimo.js',
  './wods_datos.js',
  './wods.js',
  './manifest.json',
  './hipo_datos.js',
  './hipopresivos.js',
  './core_datos.js',
  './core.js',

];


// Al instalar, guarda en caché los archivos principales y activa al instante
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {})));
});

// Al activar, borra cachés de versiones anteriores (v5, etc.) sin tocar localStorage
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Estrategia Network-First: siempre busca la versión más nueva en GitHub primero
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('firebasedatabase.app')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});