import webPush from 'web-push';
import * as notificationRepository from '../repositories/notification.repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function getNotifications(userId, role) {
  const [rows, unreadRows] = await Promise.all([
    notificationRepository.findNotifications(userId, 50),
    notificationRepository.findUnreadNotificationTypes(userId),
  ]);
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
      announcements: unreadRows.filter((item) => item.type === 'announcement').length,
      replies: unreadRows.filter((item) => item.type === 'reply').length,
      total: unreadRows.length,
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


const pushPublicKey = process.env.WEB_PUSH_PUBLIC_KEY;
const pushPrivateKey = process.env.WEB_PUSH_PRIVATE_KEY;
const pushSubject = process.env.WEB_PUSH_SUBJECT || 'mailto:admin@kyu-r.app';

function isPushConfigured() {
  return Boolean(pushPublicKey && pushPrivateKey);
}

if (isPushConfigured()) {
  webPush.setVapidDetails(pushSubject, pushPublicKey, pushPrivateKey);
}

export function getPushPublicKey() {
  if (!isPushConfigured()) {
    throw new AppError('Background push notifications are not configured on the server yet.', 503);
  }
  return pushPublicKey;
}

export async function savePushSubscription(userId, subscription) {
  if (!isPushConfigured()) {
    throw new AppError('Background push notifications are not configured on the server yet.', 503);
  }
  const endpoint = subscription?.endpoint;
  const p256dh = subscription?.keys?.p256dh;
  const auth = subscription?.keys?.auth;
  let parsedEndpoint;
  try { parsedEndpoint = new URL(endpoint); } catch {
    throw new AppError('Invalid push subscription endpoint.', 400);
  }
  if (parsedEndpoint.protocol !== 'https:' || !p256dh || !auth
      || typeof p256dh !== 'string' || typeof auth !== 'string'
      || p256dh.length > 256 || auth.length > 256) {
    throw new AppError('Invalid push subscription.', 400);
  }
  await notificationRepository.upsertPushSubscription(userId, {
    endpoint: parsedEndpoint.toString(),
    expirationTime: Number.isFinite(subscription.expirationTime) ? subscription.expirationTime : null,
    keys: { p256dh, auth },
  });
}

export async function removePushSubscription(userId, endpoint) {
  let parsedEndpoint;
  try { parsedEndpoint = new URL(endpoint); } catch {
    throw new AppError('Invalid push subscription endpoint.', 400);
  }
  if (parsedEndpoint.protocol !== 'https:') throw new AppError('Invalid push subscription endpoint.', 400);
  await notificationRepository.deletePushSubscription(userId, parsedEndpoint.toString());
}

export async function sendReplyPushNotification(notification) {
  if (!isPushConfigured() || notification?.type !== 'reply' || !notification.recipient_user_id) return;
  const [subscriptions, context] = await Promise.all([
    notificationRepository.findPushSubscriptions(notification.recipient_user_id),
    notificationRepository.findReplyPushContext(notification),
  ]);
  const announcement = context.announcement;
  if (!announcement || announcement.status !== 'published'
      || (announcement.published_at && new Date(announcement.published_at).getTime() > Date.now())
      || (announcement.expires_at && new Date(announcement.expires_at).getTime() <= Date.now())) return;

  const actorName = context.actor?.display_name || context.actor?.username || 'Someone';
  const payload = JSON.stringify({
    type: 'reply',
    title: `${actorName} replied to your comment`,
    body: String(notification.message || 'You have a new reply.').slice(0, 180),
    announcementTitle: announcement.title || 'Announcement',
    notificationId: notification.id,
    announcementId: notification.announcement_id,
    commentId: notification.comment_id,
    url: `/announcements?announcementId=${encodeURIComponent(notification.announcement_id)}&commentId=${encodeURIComponent(notification.comment_id || '')}`,
  });

  await Promise.allSettled(subscriptions.map(async (subscription) => {
    try {
      await webPush.sendNotification({
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      }, payload, { TTL: 60 * 60 * 24, urgency: 'high', topic: `reply-${String(notification.id).replace(/-/g, '').slice(0, 32)}` });
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) {
        await notificationRepository.deletePushSubscriptionById(subscription.id);
      } else {
        console.error('[notifications] Web Push delivery failed:', error.statusCode || error.message);
      }
    }
  }));
}
