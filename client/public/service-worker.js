self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch {
      payload = { body: event.data?.text?.() || 'You have a new reply.' };
    }

    if (payload.type !== 'reply') return;

    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appIsVisible = windows.some((client) => client.visibilityState === 'visible');
    if (appIsVisible) return;

    const url = typeof payload.url === 'string' && payload.url.startsWith('/')
      && !payload.url.startsWith('//')
      ? new URL(payload.url, self.location.origin).href
      : new URL('/notifications', self.location.origin).href;

    await self.registration.showNotification(payload.title || 'New reply on Kyu-R', {
      body: payload.body || 'You have a new reply.',
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: payload.notificationId ? `kyur-reply-${payload.notificationId}` : 'kyur-reply',
      renotify: false,
      data: { url, notificationId: payload.notificationId || null },
      timestamp: Date.now(),
      vibrate: [120, 60, 120],
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url;
  const url = typeof targetUrl === 'string' && targetUrl.startsWith('/')
    && !targetUrl.startsWith('//')
    ? new URL(targetUrl, self.location.origin).href
    : new URL('/notifications', self.location.origin).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      if ('navigate' in client) await client.navigate(url);
      return client.focus();
    }
    return self.clients.openWindow(url);
  })());
});
