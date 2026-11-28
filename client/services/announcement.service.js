import api from './api';

export async function getAnnouncements() {
  const data = await api.get('/announcements');
  return data?.announcements ?? [];
}

export async function getAllAnnouncements() {
  const data = await api.get('/admin/announcements');
  return data?.announcements ?? [];
}

export async function createAnnouncement(payload) {
  const data = await api.post('/admin/announcements', payload);
  return data?.announcement;
}

export async function updateAnnouncement(id, payload) {
  const data = await api.patch(`/admin/announcements/${id}`, payload);
  return data?.announcement;
}

export async function deleteAnnouncement(id) {
  return api.delete(`/admin/announcements/${id}`);
}
