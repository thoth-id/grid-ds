// Grid PWA service worker: web push and an optional offline page.
// Push payload (JSON): { title, body, icon, badge, tag, url } or { title, body, data: { url } }.

// Set to true to show a small offline page when a navigation fails.
const OFFLINE = false;

const CACHE = 'grid-pwa-v1';
const OFFLINE_URL = '/__offline';
const OFFLINE_HTML = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title>'
  + '<body style="font:16px system-ui;margin:0;display:grid;place-items:center;min-height:100vh;text-align:center"><main><h1>You are offline</h1><p>Check your connection and try again.</p></main>';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  if (!OFFLINE) return;
  event.waitUntil(caches.open(CACHE).then((cache) => cache.put(OFFLINE_URL, new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (!OFFLINE || event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)));
});

function sameOriginUrl(value) {
  try {
    const url = new URL(value, self.location.origin);
    if (url.origin === self.location.origin) return url.href;
  } catch (e) { }
  return new URL('/', self.location.origin).href;
}

function scoped(path) {
  return new URL(path, self.registration.scope).href;
}

self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try { data = event.data.json(); } catch (e) { data = { body: event.data.text() }; }
  }
  if (!data || typeof data !== 'object') data = { body: String(data) };
  const inner = data.data && typeof data.data === 'object' ? data.data : {};
  const url = sameOriginUrl(data.url || inner.url || '/');
  event.waitUntil(self.registration.showNotification(data.title || 'Notification', {
    body: data.body,
    icon: data.icon || scoped('icons/icon-192.png'),
    badge: data.badge || scoped('icons/badge-72.png'),
    tag: data.tag,
    data: { url },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = sameOriginUrl((event.notification.data && event.notification.data.url) || '/');
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const exact = list.find((c) => c.url === target);
      if (exact) return exact.focus();
      const same = list
        .filter((c) => new URL(c.url).origin === self.location.origin)
        .sort((a, b) => (b.visibilityState === 'visible') - (a.visibilityState === 'visible') || b.focused - a.focused)[0];
      if (same) return same.focus().then((c) => (c && c.navigate ? c.navigate(target) : c)).catch(() => self.clients.openWindow(target));
      return self.clients.openWindow(target);
    })
  );
});
