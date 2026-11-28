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

export async function getPublishedAnnouncements(role) {
  const now = new Date().toISOString();
  const rows = role === 'Developer' || role === 'Researcher'
    ? await announcementRepository.findAllPublishedAnnouncements(now)
    : await announcementRepository.findPublishedAnnouncements(
        role === 'Teacher' ? 'teachers' : 'students',
        now
      );
  return rows.map(normalizeAnnouncement);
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
