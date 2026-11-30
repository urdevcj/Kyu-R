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

export async function toggleAnnouncementHeart(id) {
  return api.post(`/announcements/${id}/heart`, {});
}

export async function getAnnouncementComments(id, before = null) {
  const query = before ? `?before=${encodeURIComponent(JSON.stringify(before))}` : '';
  const data = await api.get(`/announcements/${id}/comments${query}`);
  return {
    comments: data?.comments ?? [],
    hasMore: Boolean(data?.hasMore),
    nextCursor: data?.nextCursor ?? null,
  };
}

export async function addAnnouncementComment(id, body, parentCommentId = null) {
  const data = await api.post(`/announcements/${id}/comments`, { body, parentCommentId });
  return data?.comment;
}

export async function toggleAnnouncementCommentHeart(announcementId, commentId) {
  return api.post(`/announcements/${announcementId}/comments/${commentId}/heart`, {});
}

export async function deleteAnnouncementComment(announcementId, commentId) {
  return api.delete(`/announcements/${announcementId}/comments/${commentId}`);
}
