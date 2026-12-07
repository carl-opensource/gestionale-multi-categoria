/*
 * Service worker del Gestionale Multi-Categoria.
 * Il sito è statico (Next export) e vive sotto un basePath (es. /gestionale-multi-categoria/):
 * tutti i percorsi sono ricavati dallo scope di registrazione, mai scritti a mano.
 *
 * Strategie:
 *  - navigazioni (pagine HTML): rete prima, poi cache, poi la dashboard in cache;
 *  - /_next/static/ (file con hash, immutabili): cache prima;
 *  - altre GET dello stesso sito: stale-while-revalidate;
 *  - richieste verso altri domini: ignorate (passano dalla rete).
 *
 * Alzare VERSION a ogni cambio di strategia: al prossimo "activate" le cache vecchie vengono rimosse.
 */
const VERSION = 'v1';
const PREFIX = 'gmc-';
const PAGES = `${PREFIX}pages-${VERSION}`;
const STATIC = `${PREFIX}static-${VERSION}`;
const ASSETS = `${PREFIX}assets-${VERSION}`;

const SCOPE = new URL(self.registration.scope); // es. https://host/gestionale-multi-categoria/
const BASE = SCOPE.pathname; // termina sempre con '/'
const FALLBACK_PAGE = `${BASE}app/dashboard/`;
const SHELL = [FALLBACK_PAGE, `${BASE}login/`, `${BASE}manifest.webmanifest`, `${BASE}icons/icon-192.png`];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      // best effort: se una risorsa manca l'installazione non deve fallire
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([PAGES, STATIC, ASSETS]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function isCacheable(response) {
  return response && response.ok && (response.type === 'basic' || response.type === 'default');
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(FALLBACK_PAGE));
    if (cached) return cached;
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>Senza connessione</title><body style="font-family:system-ui;padding:2rem;color:#1C2431;background:#F6F7F4">' +
        '<h1>Sei senza connessione</h1><p>Questa pagina non è ancora disponibile offline. Riprova quando torna la rete.</p></body>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (isCacheable(response)) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (isCacheable(response)) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const response = await network;
  return response || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin) return; // altri domini: niente cache
  if (!url.pathname.startsWith(BASE)) return; // fuori dallo scope dell'app
  if (url.pathname === `${BASE}sw.js`) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (url.pathname.startsWith(`${BASE}_next/static/`)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(event));
});
