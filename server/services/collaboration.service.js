import * as collaborationRepository from '../repositories/collaboration.repository.js';
import * as userRepository          from '../repositories/user.repository.js';
import * as versionHistoryService   from './versionHistory.service.js';
import * as quizRepository          from '../repositories/quiz.repository.js';
import { AppError }                 from '../middleware/errorHandler.js';
import { MAX_COLLABORATORS }        from '../utils/constants.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function getCollaborators(quizId) {
  const rows = await collaborationRepository.findCollaboratorsByQuizId(quizId);
  const activeRows = rows.filter((row) => !String(row.users?.email ?? '').toLowerCase().endsWith('@deleted.invalid'));
  const fallbacks = await resolveAvatarFallbacks(activeRows.map((row) => row.users).filter(Boolean));
  return activeRows.map((row) => normalizeCollaborator(row, fallbacks));
}

export async function inviteCollaborator(quizId, targetUserId, invitedBy) {
  const user = await userRepository.findUserById(targetUserId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }
  if (user.email?.endsWith('@deleted.invalid')) {
    throw new AppError('Deleted accounts cannot be invited as collaborators.', 422);
  }

  const quiz = await quizRepository.findQuizById(quizId);

  if (quiz.owner_id === targetUserId) {
    throw new AppError('Quiz owner cannot be added as a collaborator.', 422);
  }

  const existing = await collaborationRepository.findCollaboratorByQuizAndUser(
    quizId,
    targetUserId
  );

  if (existing) {
    throw new AppError('User is already a collaborator on this quiz.', 409);
  }

  const count = await collaborationRepository.countCollaboratorsByQuizId(quizId);

  if (count >= MAX_COLLABORATORS) {
    throw new AppError(
      `This quiz already has the maximum number of collaborators (${MAX_COLLABORATORS}).`,
      422
    );
  }

  let row;
  try {
    row = await collaborationRepository.addCollaborator(quizId, targetUserId, invitedBy);
  } catch (error) {
    if (error?.code === 'P0001') {
      const status = /current quiz owner/i.test(error.message) ? 409 : 422;
      throw new AppError(error.message, status);
    }
    if (error?.code === '23505') {
      throw new AppError('User is already a collaborator on this quiz.', 409);
    }
    if (error?.code === '23503') {
      throw new AppError('The quiz or user is no longer available.', 404);
    }
    throw error;
  }

  const fallbacks = await resolveAvatarFallbacks([user]);
  return normalizeCollaborator({ ...row, users: user }, fallbacks);
}

export async function removeCollaborator(quizId, targetUserId, currentOwnerId) {
  const existing = await collaborationRepository.findCollaboratorByQuizAndUser(
    quizId,
    targetUserId
  );

  if (!existing) {
    throw new AppError('User is not a collaborator on this quiz.', 404);
  }

  try {
    const removed = await collaborationRepository.removeCollaborator(
      quizId,
      targetUserId,
      currentOwnerId
    );
    if (!removed) throw new AppError('User is not a collaborator on this quiz.', 404);
  } catch (error) {
    if (error?.code === 'P0001') {
      throw new AppError('Quiz ownership has changed. Refresh and try again.', 409);
    }
    throw error;
  }
}

export async function transferOwnership(quizId, newOwnerId, currentOwnerId) {
  const user = await userRepository.findUserById(newOwnerId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const existing = await collaborationRepository.findCollaboratorByQuizAndUser(
    quizId,
    newOwnerId
  );

  if (!existing) {
    throw new AppError('Ownership can only be transferred to an existing collaborator.', 422);
  }

  try {
    // Snapshot the quiz before ownership changes hands. The database RPC
    // verifies the owner under the quiz row lock before accepting the snapshot.
    await versionHistoryService.saveVersion(quizId, currentOwnerId);
    await collaborationRepository.transferOwnership(quizId, currentOwnerId, newOwnerId);
  } catch (error) {
    if (error?.code === 'P0001' && error.message?.includes('ownership has changed')) {
      throw new AppError('Quiz ownership has changed. Refresh and try again.', 409);
    }
    if (error?.code === 'P0001' && error.message?.includes('existing collaborator')) {
      throw new AppError('Ownership can only be transferred to an existing collaborator.', 422);
    }
    throw error;
  }
}
function normalizeCollaborator(row, fallbacks) {
  return {
    userId: row.user_id,
    invitedBy: row.invited_by,
    joinedAt: row.joined_at,
    username: row.users?.username ?? null,
    displayName: row.users?.display_name ?? null,
    avatarUrl: row.users?.avatar_url ?? null,
    googlePhotoUrl: fallbacks?.get(String(row.users?.id))?.googlePhotoUrl ?? null,
  };
}
