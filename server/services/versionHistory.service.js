import * as versionHistoryRepository from '../repositories/versionHistory.repository.js';
import * as quizRepository           from '../repositories/quiz.repository.js';
import { AppError }                  from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function saveVersion(quizId, savedBy) {
  return versionHistoryRepository.createVersion(quizId, savedBy);
}

export async function getVersions(quizId) {
  const rows = await versionHistoryRepository.findVersionsByQuizId(quizId);
  const fallbacks = await resolveAvatarFallbacks(rows.map((row) => row.users).filter(Boolean));
  return rows.map((row) => ({
    id: row.id,
    versionNum: row.version_num,
    savedAt: row.saved_at,
    savedBy: row.users ? {
      username: row.users.username,
      displayName: row.users.display_name,
      avatarUrl: row.users.avatar_url,
      gravatarUrl: fallbacks.get(String(row.users.id))?.gravatarUrl ?? null,
      googlePhotoUrl: fallbacks.get(String(row.users.id))?.googlePhotoUrl ?? null,
    } : null,
  }));
}

export async function getVersion(quizId, versionId) {
  const version = await versionHistoryRepository.findVersionById(quizId, versionId);

  if (!version) {
    throw new AppError('Version not found.', 404);
  }

  return {
    id: version.id,
    versionNum: version.version_num,
    snapshot: version.snapshot,
    savedAt: version.saved_at,
    savedBy: version.saved_by,
  };
}

export async function revertToVersion(quizId, versionId, revertedBy) {
  const version = await versionHistoryRepository.findVersionById(quizId, versionId);

  if (!version) {
    throw new AppError('Version not found.', 404);
  }

  try {
    await versionHistoryRepository.restoreVersionSnapshot(quizId, revertedBy, version.snapshot);
  } catch (error) {
    if (error?.code === 'P0001') {
      throw new AppError(error.message || 'This quiz version cannot be restored.', 409);
    }
    throw error;
  }

  return quizRepository.findQuizById(quizId);
}