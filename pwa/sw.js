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

self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try { data = event.data.json(); } catch (e) { data = { body: event.data.text() }; }
  }
  const url = data.url || (data.data && data.data.url) || '/';
  event.waitUntil(self.registration.showNotification(data.title || 'Notification', {
    body: data.body,
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/badge-72.png',
    tag: data.tag,
    data: { url },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const exact = list.find((c) => c.url === target);
      if (exact) return exact.focus();
      const same = list.find((c) => new URL(c.url).origin === self.location.origin);
      if (same) return same.focus().then((c) => (c && c.navigate ? c.navigate(target) : c)).catch(() => self.clients.openWindow(target));
      return self.clients.openWindow(target);
    })
  );
});
