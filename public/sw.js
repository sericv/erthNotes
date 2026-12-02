// Saeer Web Push Service Worker
// Handles background push events and notification clicks when the app is closed or open.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'تذكير من سير',
    body: 'لديك تذكير مجدول في سير',
    data: { url: '/' },
  };

  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const title = payload.title || 'تذكير من سير';
  const options = {
    body: payload.body || '',
    icon: payload.icon || "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40' fill='none'><circle cx='20' cy='20' r='18' fill='%23FAF8F5' stroke='%23A3684E' stroke-width='2'/><path d='M25.5 13.5C24.5 10.5 16 10.5 14.5 14C13 17.5 27 22.5 25.5 26C24 29.5 15.5 29.5 14.5 26.5' stroke='%23A3684E' stroke-width='2.8' stroke-linecap='round'/><circle cx='25.5' cy='13.5' r='2.5' fill='%23A3684E'/><circle cx='14.5' cy='26.5' r='2' fill='%23A3684E' fill-opacity='0.7'/></svg>",
    badge: payload.badge || payload.icon,
    tag: payload.tag || (payload.data && payload.data.reminderId ? `reminder-${payload.data.reminderId}` : 'saeer-reminder'),
    renotify: true,
    requireInteraction: true,
    dir: 'rtl',
    lang: 'ar',
    data: payload.data || { url: '/' },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notificationData = event.notification.data || {};
  const targetUrl = notificationData.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If a window is already open, focus it and post a message
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'ATHAR_NOTIFICATION_CLICK',
            data: notificationData,
          });
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
