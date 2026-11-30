import supabase from '../config/supabase.js';

const NOTIFICATION_FIELDS = 'id, recipient_user_id, actor_user_id, type, announcement_id, comment_id, message, created_at, read_at';

export async function findNotifications(userId, limit = 50) {
  const { data, error } = await supabase
    .from('notifications')
    .select(NOTIFICATION_FIELDS)
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function findUnreadNotificationTypes(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .select('type')
    .eq('recipient_user_id', userId)
    .is('read_at', null);
  if (error) throw error;
  return data ?? [];
}

export async function findUsersByIds(ids) {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, display_name, avatar_url')
    .in('id', ids);
  if (error) throw error;
  return data ?? [];
}

export async function findAnnouncementsByIds(ids) {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('announcements')
    .select('id, title, status, audience, published_at, expires_at')
    .in('id', ids);
  if (error) throw error;
  return data ?? [];
}

export async function findCommentsByIds(ids) {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('announcement_comments')
    .select('id, announcement_id, parent_comment_id, deleted_at')
    .in('id', ids);
  if (error) throw error;
  return data ?? [];
}

export async function markNotificationRead(userId, notificationId) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_user_id', userId)
    .eq('id', notificationId)
    .is('read_at', null)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function markAllNotificationsRead(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_user_id', userId)
    .is('read_at', null)
    .select('id');
  if (error) throw error;
  return data?.length ?? 0;
}


export async function upsertPushSubscription(userId, subscription) {
  const { error } = await supabase
    .from('notification_push_subscriptions')
    .upsert({
      user_id: userId,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      expiration_time: subscription.expirationTime ?? null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'endpoint' });
  if (error) throw error;
}

export async function deletePushSubscription(userId, endpoint) {
  const { error } = await supabase
    .from('notification_push_subscriptions')
    .delete()
    .eq('user_id', userId)
    .eq('endpoint', endpoint);
  if (error) throw error;
}

export async function findPushSubscriptions(userId) {
  const { data, error } = await supabase
    .from('notification_push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('user_id', userId);
  if (error) throw error;
  return data ?? [];
}

export async function deletePushSubscriptionById(id) {
  const { error } = await supabase
    .from('notification_push_subscriptions')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function findReplyPushContext(notification) {
  const [userResult, announcementResult] = await Promise.all([
    supabase.from('users').select('username, display_name').eq('id', notification.actor_user_id).maybeSingle(),
    supabase.from('announcements').select('title, status, audience, published_at, expires_at').eq('id', notification.announcement_id).maybeSingle(),
  ]);
  if (userResult.error) throw userResult.error;
  if (announcementResult.error) throw announcementResult.error;
  return { actor: userResult.data, announcement: announcementResult.data };
}
