import * as versionHistoryRepository from '../repositories/versionHistory.repository.js';
import * as quizRepository           from '../repositories/quiz.repository.js';
import { AppError }                  from '../middleware/errorHandler.js';

export async function saveVersion(quizId, savedBy) {
  return versionHistoryRepository.createVersion(quizId, savedBy);
}

export async function getVersions(quizId) {
  const rows = await versionHistoryRepository.findVersionsByQuizId(quizId);
  return rows.map((row) => ({
    id: row.id,
    versionNum: row.version_num,
    savedAt: row.saved_at,
    savedBy: row.users ? { username: row.users.username, displayName: row.users.display_name } : null,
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

  // Snapshot the current state first, then restore the selected version atomically.
  await saveVersion(quizId, revertedBy);

  try {
    await versionHistoryRepository.restoreVersionSnapshot(quizId, version.snapshot);
  } catch (error) {
    if (error?.code === 'P0001') {
      throw new AppError(error.message || 'This quiz version cannot be restored.', 409);
    }
    throw error;
  }

  return quizRepository.findQuizById(quizId);
}