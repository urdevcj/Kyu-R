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

export async function findCommentPage(announcementId, { limit = 10, before = null } = {}) {
  let query = supabase
    .from('announcement_comments')
    .select('id, announcement_id, user_id, parent_comment_id, body, created_at')
    .eq('announcement_id', announcementId)
    .is('parent_comment_id', null)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit + 1);

  if (before?.createdAt && before?.id) {
    query = query.or(`created_at.lt.${before.createdAt},and(created_at.eq.${before.createdAt},id.lt.${before.id})`);
  }

  const { data, error } = await query;
  if (error) throw error;

  const pageRows = data ?? [];
  const hasMore = pageRows.length > limit;
  const topLevelRows = pageRows.slice(0, limit);
  const nextCursor = hasMore && topLevelRows.length
    ? { createdAt: topLevelRows[topLevelRows.length - 1].created_at, id: topLevelRows[topLevelRows.length - 1].id }
    : null;
  const parentIds = topLevelRows.map((row) => row.id);

  let replies = [];
  if (parentIds.length) {
    const result = await supabase
      .from('announcement_comments')
      .select('id, announcement_id, user_id, parent_comment_id, body, created_at')
      .in('parent_comment_id', parentIds)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });
    if (result.error) throw result.error;
    replies = result.data ?? [];
  }

  return {
    rows: [...topLevelRows.reverse(), ...replies],
    hasMore,
    nextCursor,
  };
}

export async function findCommentDescendants(parentIds) {
  const descendants = [];
  let frontier = [...parentIds];
  while (frontier.length) {
    const { data, error } = await supabase
      .from('announcement_comments')
      .select('id, announcement_id, user_id, parent_comment_id, body, created_at')
      .in('parent_comment_id', frontier)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });
    if (error) throw error;
    const rows = data ?? [];
    if (!rows.length) break;
    descendants.push(...rows);
    frontier = rows.map((row) => row.id);
  }
  return descendants;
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
    .select('id, announcement_id, user_id, parent_comment_id, body')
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

export async function countCommentDescendants(commentId) {
  let total = 0;
  let frontier = [commentId];
  while (frontier.length) {
    const { data, error } = await supabase
      .from('announcement_comments')
      .select('id')
      .in('parent_comment_id', frontier);
    if (error) throw error;
    const rows = data ?? [];
    if (!rows.length) break;
    total += rows.length;
    frontier = rows.map((row) => row.id);
  }
  return total;
}

export async function deleteComment(announcementId, commentId) {
  const { data, error } = await supabase
    .from('announcement_comments')
    .delete()
    .eq('id', commentId)
    .eq('announcement_id', announcementId)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}
