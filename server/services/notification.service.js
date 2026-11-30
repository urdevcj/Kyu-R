import * as notificationRepository from '../repositories/notification.repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function getNotifications(userId, role) {
  const [rows, unreadRows] = await Promise.all([\n    notificationRepository.findNotifications(userId, 50),\n    notificationRepository.findUnreadNotificationTypes(userId),\n  ]);
  const actorIds = [...new Set(rows.map((row) => row.actor_user_id).filter(Boolean))];
  const announcementIds = [...new Set(rows.map((row) => row.announcement_id).filter(Boolean))];
  const commentIds = [...new Set(rows.map((row) => row.comment_id).filter(Boolean))];
  const [users, announcements, comments] = await Promise.all([
    notificationRepository.findUsersByIds(actorIds),
    notificationRepository.findAnnouncementsByIds(announcementIds),
    notificationRepository.findCommentsByIds(commentIds),
  ]);
  const fallbacks = await resolveAvatarFallbacks(users);
  const userById = new Map(users.map((user) => [user.id, user]));
  const announcementById = new Map(announcements.map((item) => [item.id, item]));
  const commentById = new Map(comments.map((item) => [item.id, item]));
  const now = Date.now();

  const notifications = rows.map((row) => {
    const announcement = announcementById.get(row.announcement_id);
    const comment = commentById.get(row.comment_id);
    const audience = role === 'Teacher' ? 'teachers' : 'students';
    const canViewAnnouncement = announcement
      && announcement.status === 'published'
      && (!announcement.published_at || new Date(announcement.published_at).getTime() <= now)
      && (!announcement.expires_at || new Date(announcement.expires_at).getTime() > now)
      && (role === 'Developer' || role === 'Researcher'
        || announcement.audience === 'all'
        || announcement.audience === audience);
    const validComment = row.type !== 'reply'
      || (comment && !comment.deleted_at && comment.announcement_id === row.announcement_id);

    return {
      id: row.id,
      type: row.type,
      announcementId: canViewAnnouncement ? row.announcement_id : null,
      commentId: validComment && canViewAnnouncement ? row.comment_id : null,
      message: row.message,
      createdAt: row.created_at,
      readAt: row.read_at,
      actor: row.actor_user_id ? (() => {
        const actor = userById.get(row.actor_user_id);
        return actor ? {
          id: actor.id,
          username: actor.username,
          displayName: actor.display_name ?? actor.username,
          gravatarUrl: fallbacks.get(String(actor.id))?.gravatarUrl ?? null,
          googlePhotoUrl: fallbacks.get(String(actor.id))?.googlePhotoUrl ?? null,
        } : null;
      })() : null,
      announcementTitle: announcement?.title ?? 'Announcement',
      isAvailable: Boolean(canViewAnnouncement && validComment),
    };
  }).filter((item) => item.isAvailable);

  return {
    notifications,
    unread: {
      announcements: notifications.filter((item) => item.type === 'announcement' && !item.readAt).length,
      replies: notifications.filter((item) => item.type === 'reply' && !item.readAt).length,
      total: notifications.filter((item) => !item.readAt).length,
    },
  };
}

export async function markNotificationRead(userId, notificationId) {
  if (!/^[0-9a-f-]{36}$/i.test(String(notificationId ?? ''))) {
    throw new AppError('Invalid notification ID.', 400);
  }
  await notificationRepository.markNotificationRead(userId, notificationId);
}

export async function markAllNotificationsRead(userId) {
  return notificationRepository.markAllNotificationsRead(userId);
}
