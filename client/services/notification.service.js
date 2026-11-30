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
