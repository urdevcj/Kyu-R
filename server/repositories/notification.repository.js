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

export async function findUnreadNotificationTypes(userId) {\n  const { data, error } = await supabase\n    .from('notifications')\n    .select('type')\n    .eq('recipient_user_id', userId)\n    .is('read_at', null);\n  if (error) throw error;\n  return data ?? [];\n}\n\nexport async function findUsersByIds(ids) {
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
