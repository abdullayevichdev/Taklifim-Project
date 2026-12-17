/* TASHRIFIM service worker — installable app shell, offline fallback and push notifications.
 *
 * Caching rules (kept deliberately conservative so a deploy is never hidden behind a stale cache):
 *  - Page navigations: network first; the last good copy of index.html is used only when offline.
 *  - /assets/* (Vite output, content-hashed file names): cache first, the cache is size-capped.
 *  - Icons, fonts and the manifest: stale-while-revalidate.
 *  - Everything else (/api, Firebase auth handler under /__/, other origins, non-GET): not touched.
 */
const SHELL_CACHE = 'tashrifim-shell-v1';
const ASSET_CACHE = 'tashrifim-assets-v1';
const STATIC_CACHE = 'tashrifim-static-v1';
const KNOWN_CACHES = [SHELL_CACHE, ASSET_CACHE, STATIC_CACHE];
const ASSET_CACHE_LIMIT = 160;
const SHELL_URL = '/index.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.add(new Request(SHELL_URL, { cache: 'reload' })))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith('tashrifim-') && !KNOWN_CACHES.includes(name))
          .map((name) => caches.delete(name))
      );
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch (_) {
          /* not supported */
        }
      }
      await self.clients.claim();
    })()
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function networkFirstPage(event) {
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(event.request));
    if (response && response.ok && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.put(SHELL_URL, copy)).catch(() => undefined));
    }
    return response;
  } catch (err) {
    const cached = await caches.match(SHELL_URL, { cacheName: SHELL_CACHE });
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirstAsset(event) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    event.waitUntil(
      cache
        .put(event.request, copy)
        .then(() => trimCache(ASSET_CACHE, ASSET_CACHE_LIMIT))
        .catch(() => undefined)
    );
  }
  return response;
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(event.request);
  const network = fetch(event.request)
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        cache.put(event.request, copy).catch(() => undefined);
      }
      return response;
    })
    .catch(() => cached);
  if (cached) {
    event.waitUntil(network.then(() => undefined));
    return cached;
  }
  return network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/__/')) return;
  if (url.pathname === '/sw.js') return;
  // Range requests (audio/video seeking) must go straight to the network.
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(event));
    return;
  }
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirstAsset(event));
    return;
  }
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname === '/manifest.json' ||
    url.pathname === '/logo.svg' ||
    url.pathname === '/favicon.png'
  ) {
    event.respondWith(staleWhileRevalidate(event));
  }
});

/* ── Push notifications ─────────────────────────────────────────────────── */

const DEFAULT_TITLE = 'TASHRIFIM';

function safeSameOriginPath(raw) {
  try {
    const url = new URL(String(raw || '/dashboard'), self.location.origin);
    if (url.origin !== self.location.origin) return '/dashboard';
    return url.pathname + url.search + url.hash;
  } catch (_) {
    return '/dashboard';
  }
}

self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (_) {
      data = { body: event.data.text() };
    }
  }
  const title = String(data.title || DEFAULT_TITLE).slice(0, 120);
  const options = {
    body: String(data.body || '').slice(0, 400),
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-maskable-192.png',
    tag: data.tag ? String(data.tag).slice(0, 64) : undefined,
    renotify: Boolean(data.tag),
    lang: data.lang || 'uz',
    data: { url: safeSameOriginPath(data.url) },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = safeSameOriginPath(event.notification.data && event.notification.data.url);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
          await client.focus();
          // Let the app route in place (no full reload, so nothing unsaved is lost).
          client.postMessage({ type: 'tashrifim:navigate', url: target });
          return;
        }
      }
      await self.clients.openWindow(target);
    })()
  );
});

/* Browser rotated the subscription: tell the app so it can re-register next time it opens. */
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      windows.forEach((client) => client.postMessage({ type: 'tashrifim:push-resubscribe' }));
    })
  );
});
