// Service Worker des Planers: zeigt Mitteilungen des Wartezeit-Alarms und öffnet beim Antippen die Seite.
// Er speichert bewusst keine Seiteninhalte zwischen, die Seite bleibt verschlüsselt und kommt immer frisch.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (x) { d = { body: e.data ? e.data.text() : '' } }
  e.waitUntil(self.registration.showNotification(d.title || 'Parkplaner', {
    body: d.body || '', tag: d.tag || 'pl', renotify: true, icon: 'icon-180.png', lang: 'de', data: { ride: d.ride || '' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ride = (e.notification.data && e.notification.data.ride) || '', scope = self.registration.scope;
  e.waitUntil((async () => {
    const fenster = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of fenster) {
      if (!c.url.startsWith(scope)) continue;
      if (ride) c.postMessage({ type: 'pl-ride', id: ride });
      return c.focus();
    }
    return self.clients.openWindow(scope + (ride ? '#f=' + ride : ''));
  })());
});
