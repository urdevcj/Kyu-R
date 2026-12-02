import * as announcementRepository from '../repositories/announcement.repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

const normalizeAnnouncement = (row) => ({
  id: row.id,
  title: row.title,
  body: row.body,
  audience: row.audience,
  status: row.status,
  isPinned: Boolean(row.is_pinned),
  commentsDisabled: Boolean(row.comments_disabled),
  publishedAt: row.published_at,
  expiresAt: row.expires_at,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export async function getPublishedAnnouncements(role, userId) {
  const now = new Date().toISOString();
  const rows = role === 'Developer' || role === 'Researcher'
    ? await announcementRepository.findAllPublishedAnnouncements(now)
    : await announcementRepository.findPublishedAnnouncements(
        role === 'Teacher' ? 'teachers' : 'students',
        now
      );

  const summaries = await announcementRepository.getSocialSummary(
    rows.map((row) => row.id),
    userId
  );
  const summaryById = new Map(summaries.map((summary) => [summary.announcement_id, summary]));

  return rows.map((row) => {
    const summary = summaryById.get(row.id);
    return {
      ...normalizeAnnouncement(row),
      heartCount: Number(summary?.heart_count ?? 0),
      commentCount: Number(summary?.comment_count ?? 0),
      hasHearted: Boolean(summary?.has_hearted),
    };
  });
}

export async function getAllAnnouncements() {
  const rows = await announcementRepository.findAllAnnouncements();
  return rows.map(normalizeAnnouncement);
}

export async function createAnnouncement(payload, userId) {
  validateExpiry(payload.expiresAt);
  const row = await announcementRepository.createAnnouncement(
    toDatabasePayload(payload, userId, userId)
  );
  return normalizeAnnouncement(row);
}

export async function updateAnnouncement(id, payload, userId, role) {
  if (payload.expiresAt !== undefined) validateExpiry(payload.expiresAt);
  const existing = await announcementRepository.findAnnouncementById(id);
  if (!existing) throw new AppError('Announcement not found.', 404);
  assertAnnouncementOwnership(existing, userId, role);

  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title;
  if (payload.body !== undefined) updates.body = payload.body;
  if (payload.audience !== undefined) updates.audience = payload.audience;
  if (payload.status !== undefined) {
    updates.status = payload.status;
    updates.published_at = payload.status === 'published'
      ? (existing.status === 'published' ? existing.published_at : new Date().toISOString())
      : existing.published_at;
  }
  if (payload.isPinned !== undefined) updates.is_pinned = payload.isPinned;
  if (payload.commentsDisabled !== undefined) updates.comments_disabled = payload.commentsDisabled;
  if (payload.expiresAt !== undefined) updates.expires_at = payload.expiresAt;
  updates.updated_by = userId;

  const row = await announcementRepository.updateAnnouncement(id, updates);
  return normalizeAnnouncement(row);
}

export async function deleteAnnouncement(id, userId, role) {
  const existing = await announcementRepository.findAnnouncementById(id);
  if (!existing) throw new AppError('Announcement not found.', 404);
  assertAnnouncementOwnership(existing, userId, role);
  await announcementRepository.deleteAnnouncement(id);
}

function assertAnnouncementOwnership(announcement, userId, role) {
  if (role !== 'Developer' && announcement.created_by !== userId) {
    throw new AppError('You can only manage announcements you created.', 403);
  }
}

export async function toggleAnnouncementHeart(announcementId, role, userId) {
  await assertPublishedForAudience(announcementId, role);
  const result = await announcementRepository.toggleHeart(announcementId, userId);
  return {
    hasHearted: Boolean(result.hasHearted),
    heartCount: Number(result.heartCount ?? 0),
  };
}

export async function getAnnouncementComments(announcementId, role, userId, { before = null } = {}) {
  await assertPublishedForAudience(announcementId, role);
  const page = await announcementRepository.findCommentPage(announcementId, { limit: 10, before });
  const descendants = await announcementRepository.findCommentDescendants(page.rows.filter((row) => !row.parent_comment_id).map((row) => row.id));
  const rows = [...page.rows, ...descendants];
  const [users, reactions] = await Promise.all([
    announcementRepository.findUsersByIds([...new Set(rows.map((row) => row.user_id))]),
    announcementRepository.getCommentReactionSummary(rows.map((row) => row.id), userId),
  ]);
  const fallbacks = await resolveAvatarFallbacks(users);
  const userById = new Map(users.map((user) => [user.id, user]));
  const reactionById = new Map(reactions.map((reaction) => [reaction.comment_id, reaction]));

  return {
    comments: rows.map((row) => normalizeComment(row, userById.get(row.user_id), reactionById.get(row.id), fallbacks)),
    hasMore: page.hasMore,
    nextCursor: page.nextCursor,
  };
}

export async function addAnnouncementComment(announcementId, role, userId, body, parentCommentId = null) {
  const announcement = await assertPublishedForAudience(announcementId, role);
  if (announcement.comments_disabled) throw new AppError('Comments are disabled for this announcement.', 403);
  if (parentCommentId) {
    const parent = await announcementRepository.findCommentById(parentCommentId);
    if (!parent || parent.deleted_at || parent.announcement_id !== announcementId) {
      throw new AppError('Reply target not found.', 404);
    }
  }
  const row = await announcementRepository.createComment(announcementId, userId, body.trim(), parentCommentId);
  const [user] = await announcementRepository.findUsersByIds([userId]);
  const fallbacks = await resolveAvatarFallbacks(user ? [user] : []);
  return normalizeComment(row, user, {}, fallbacks);
}

export async function toggleAnnouncementCommentHeart(announcementId, commentId, role, userId) {
  await assertPublishedForAudience(announcementId, role);
  const comment = await announcementRepository.findCommentById(commentId);
  if (!comment || comment.deleted_at || comment.announcement_id !== announcementId) {
    throw new AppError('Comment not found.', 404);
  }
  const result = await announcementRepository.toggleCommentHeart(commentId, userId);
  return { hasHearted: Boolean(result.hasHearted), heartCount: Number(result.heartCount ?? 0), authorHasHearted: Boolean(result.authorHasHearted) };
}

export async function removeAnnouncementComment(announcementId, commentId, role, userId) {
  await assertPublishedForAudience(announcementId, role);
  const comment = await announcementRepository.findCommentById(commentId);
  if (!comment || comment.announcement_id !== announcementId) {
    throw new AppError('Comment not found.', 404);
  }
  if (comment.user_id !== userId && role !== 'Developer') {
    throw new AppError('You cannot delete this comment.', 403);
  }
  const result = await announcementRepository.deleteCommentAndPrune(announcementId, commentId, userId);
  if (!result?.deleted_ids?.length && !result?.retained_comment) {
    throw new AppError('Comment not found.', 404);
  }
  return {
    deletedIds: result.deleted_ids ?? [],
    retainedComment: Boolean(result.retained_comment),
    deletedCount: (result.deleted_ids ?? []).length,
  };
}

async function assertPublishedForAudience(announcementId, role) {
  const announcement = await announcementRepository.findAnnouncementById(announcementId);
  if (!announcement || announcement.status !== 'published') {
    throw new AppError('Announcement not found.', 404);
  }
  if (announcement.published_at && new Date(announcement.published_at) > new Date()) {
    throw new AppError('Announcement is not published yet.', 404);
  }
  if (announcement.expires_at && new Date(announcement.expires_at) <= new Date()) {
    throw new AppError('Announcement has expired.', 404);
  }
  const audience = role === 'Teacher' ? 'teachers' : 'students';
  if (role !== 'Developer' && role !== 'Researcher' &&
      announcement.audience !== 'all' && announcement.audience !== audience) {
    throw new AppError('Announcement not found.', 404);
  }
  return announcement;
}

function normalizeComment(row, user, reaction = {}, fallbacks) {
  return {
    id: row.id,
    announcementId: row.announcement_id,
    parentCommentId: row.parent_comment_id ?? null,
    heartCount: row.deleted_at ? 0 : Number(reaction.heart_count ?? 0),
    hasHearted: row.deleted_at ? false : Boolean(reaction.has_hearted),
    authorHasHearted: row.deleted_at ? false : Boolean(reaction.author_has_hearted),
    userId: row.user_id,
    body: row.deleted_at ? null : row.body,
    isDeleted: Boolean(row.deleted_at),
    createdAt: row.created_at,
    author: row.deleted_at ? null : {
      username: user?.username ?? 'user',
      displayName: user?.display_name ?? user?.username ?? 'Kyu-R user',
      avatarUrl: user?.avatar_url ?? null,
      googlePhotoUrl: fallbacks?.get(String(user?.id))?.googlePhotoUrl ?? null,
    },
  };
}

function validateExpiry(expiresAt) {
  if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
    throw new AppError('Expiry date must be in the future.', 422);
  }
}

function toDatabasePayload(payload, createdBy, updatedBy) {
  const status = payload.status ?? 'draft';
  return {
    title: payload.title,
    body: payload.body,
    audience: payload.audience,
    status,
    is_pinned: Boolean(payload.isPinned),
    comments_disabled: Boolean(payload.commentsDisabled),
    published_at: status === 'published' ? new Date().toISOString() : null,
    expires_at: payload.expiresAt ?? null,
    created_by: createdBy,
    updated_by: updatedBy,
  };
}
