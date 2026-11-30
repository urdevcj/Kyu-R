import supabase from '../config/supabase.js';

const ANNOUNCEMENT_FIELDS = 'id, title, body, audience, status, is_pinned, published_at, expires_at, created_by, updated_by, created_at, updated_at';

export async function findPublishedAnnouncements(audience, now) {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_FIELDS)
    .eq('status', 'published')
    .in('audience', ['all', audience])
    .lte('published_at', now)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function findAllPublishedAnnouncements(now) {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_FIELDS)
    .eq('status', 'published')
    .lte('published_at', now)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function findAllAnnouncements() {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_FIELDS)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function findAnnouncementById(id) {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_FIELDS)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function createAnnouncement(payload) {
  const { data, error } = await supabase
    .from('announcements')
    .insert(payload)
    .select(ANNOUNCEMENT_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

export async function updateAnnouncement(id, payload) {
  const { data, error } = await supabase
    .from('announcements')
    .update(payload)
    .eq('id', id)
    .select(ANNOUNCEMENT_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(id) {
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function getSocialSummary(announcementIds, userId) {
  if (!announcementIds.length) return [];
  const { data, error } = await supabase.rpc('get_announcement_social_summary', {
    p_announcement_ids: announcementIds,
    p_user_id: userId,
  });
  if (error) throw error;
  return data ?? [];
}

export async function toggleHeart(announcementId, userId) {
  const { data, error } = await supabase.rpc('toggle_announcement_heart', {
    p_announcement_id: announcementId,
    p_user_id: userId,
  });
  if (error) throw error;
  return data ?? { hasHearted: false, heartCount: 0 };
}

export async function findComments(announcementId, limit = 50) {
  const { data, error } = await supabase
    .from('announcement_comments')
    .select('id, announcement_id, user_id, parent_comment_id, body, created_at')
    .eq('announcement_id', announcementId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function findUsersByIds(userIds) {
  if (!userIds.length) return [];
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, display_name, avatar_url')
    .in('id', userIds);
  if (error) throw error;
  return data ?? [];
}

export async function getCommentReactionSummary(commentIds, userId) {
  if (!commentIds.length) return [];
  const { data, error } = await supabase.rpc('get_announcement_comment_reaction_summary', {
    p_comment_ids: commentIds,
    p_user_id: userId,
  });
  if (error) throw error;
  return data ?? [];
}

export async function toggleCommentHeart(commentId, userId) {
  const { data, error } = await supabase.rpc('toggle_announcement_comment_heart', {
    p_comment_id: commentId,
    p_user_id: userId,
  });
  if (error) throw error;
  return data ?? { hasHearted: false, heartCount: 0 };
}

export async function findCommentById(commentId) {
  const { data, error } = await supabase
    .from('announcement_comments')
    .select('id, announcement_id, parent_comment_id')
    .eq('id', commentId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function createComment(announcementId, userId, body, parentCommentId = null) {
  const { data, error } = await supabase
    .from('announcement_comments')
    .insert({ announcement_id: announcementId, user_id: userId, body, parent_comment_id: parentCommentId })
    .select('id, announcement_id, user_id, parent_comment_id, body, created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteComment(announcementId, commentId, userId) {
  const { data, error } = await supabase
    .from('announcement_comments')
    .delete()
    .eq('id', commentId)
    .eq('announcement_id', announcementId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}
