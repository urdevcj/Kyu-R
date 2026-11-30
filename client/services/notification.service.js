import api from './api';

export async function getNotifications() {
  const data = await api.get('/notifications');
  return {
    notifications: data?.notifications ?? [],
    unread: data?.unread ?? { announcements: 0, replies: 0, total: 0 },
  };
}

export async function markNotificationRead(id) {
  return api.post(`/notifications/${id}/read`, {});
}

export async function markAllNotificationsRead() {
  return api.post('/notifications/read-all', {});
}


function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const raw = window.atob(padded);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

export async function getPushSubscription() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Background push is not supported by this browser.');
  }
  const registration = await navigator.serviceWorker.getRegistration('/');
  return registration?.pushManager.getSubscription() ?? null;
}

export async function enableReplyPushNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    throw new Error('This browser does not support background push notifications.');
  }
  if (!window.isSecureContext) {
    throw new Error('Background push requires HTTPS.');
  }

  const permission = Notification.permission === 'default'
    ? await Notification.requestPermission()
    : Notification.permission;
  if (permission !== 'granted') {
    throw new Error(permission === 'denied'
      ? 'Notifications are blocked in your browser settings.'
      : 'Notification permission was not granted.');
  }

  const registration = await navigator.serviceWorker.register('/service-worker.js', { scope: '/' });
  await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    const { publicKey } = await api.get('/notifications/push/public-key');
    if (!publicKey) throw new Error('Push notifications are not configured yet.');
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeBase64Url(publicKey),
    });
  }

  await api.post('/notifications/push/subscriptions', subscription.toJSON());
  return subscription;
}

export async function disableReplyPushNotifications() {
  const registration = await navigator.serviceWorker.getRegistration('/');
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  await api.delete('/notifications/push/subscriptions', { endpoint: subscription.endpoint });
  await subscription.unsubscribe();
}
