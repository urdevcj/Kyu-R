import * as announcementRepository from '../repositories/announcement.repository.js';
import { AppError } from '../middleware/errorHandler.js';

const normalizeAnnouncement = (row) => ({
  id: row.id,
  title: row.title,
  body: row.body,
  audience: row.audience,
  status: row.status,
  isPinned: Boolean(row.is_pinned),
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

export async function updateAnnouncement(id, payload, userId) {
  if (payload.expiresAt !== undefined) validateExpiry(payload.expiresAt);
  const existing = await announcementRepository.findAnnouncementById(id);
  if (!existing) throw new AppError('Announcement not found.', 404);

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
  if (payload.expiresAt !== undefined) updates.expires_at = payload.expiresAt;
  updates.updated_by = userId;

  const row = await announcementRepository.updateAnnouncement(id, updates);
  return normalizeAnnouncement(row);
}

export async function deleteAnnouncement(id) {
  const existing = await announcementRepository.findAnnouncementById(id);
  if (!existing) throw new AppError('Announcement not found.', 404);
  await announcementRepository.deleteAnnouncement(id);
}

export async function toggleAnnouncementHeart(announcementId, role, userId) {
  await assertPublishedForAudience(announcementId, role);
  const hasHearted = await announcementRepository.toggleHeart(announcementId, userId);
  const summary = await announcementRepository.getSocialSummary([announcementId], userId);
  return {
    hasHearted,
    heartCount: Number(summary[0]?.heart_count ?? 0),
  };
}

export async function getAnnouncementComments(announcementId, role) {
  await assertPublishedForAudience(announcementId, role);
  const rows = await announcementRepository.findComments(announcementId);
  const users = await announcementRepository.findUsersByIds([...new Set(rows.map((row) => row.user_id))]);
  const userById = new Map(users.map((user) => [user.id, user]));

  return rows.reverse().map((row) => normalizeComment(row, userById.get(row.user_id)));
}

export async function addAnnouncementComment(announcementId, role, userId, body) {
  await assertPublishedForAudience(announcementId, role);
  const row = await announcementRepository.createComment(announcementId, userId, body.trim());
  const [user] = await announcementRepository.findUsersByIds([userId]);
  return normalizeComment(row, user);
}

export async function removeAnnouncementComment(announcementId, commentId, role, userId) {
  await assertPublishedForAudience(announcementId, role);
  const deleted = await announcementRepository.deleteComment(announcementId, commentId, userId);
  if (!deleted) throw new AppError('Comment not found or you cannot delete it.', 404);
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
}

function normalizeComment(row, user) {
  return {
    id: row.id,
    announcementId: row.announcement_id,
    userId: row.user_id,
    body: row.body,
    createdAt: row.created_at,
    author: {
      username: user?.username ?? 'user',
      displayName: user?.display_name ?? user?.username ?? 'Kyu-R user',
      avatarUrl: user?.avatar_url ?? null,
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
    published_at: status === 'published' ? new Date().toISOString() : null,
    expires_at: payload.expiresAt ?? null,
    created_by: createdBy,
    updated_by: updatedBy,
  };
}
