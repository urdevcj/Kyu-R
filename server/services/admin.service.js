import * as adminRepository from '../repositories/admin.repository.js';
import * as roleRepository  from '../repositories/role.repository.js';
import * as userService from './user.service.js';
import * as profileRepository from '../repositories/profile.repository.js';
import { Roles }            from '../utils/roles.js';
import { AppError }         from '../middleware/errorHandler.js';
import supabase from '../config/supabase.js';
import firebaseApp from '../config/firebase.js';
import { getAuth } from 'firebase-admin/auth';
import { disconnectUserSockets } from '../socket/index.js';
import * as lanMultiplayerService from './lanMultiplayer.service.js';

const firebaseAuth = getAuth(firebaseApp);

export async function getSettings() {
  return adminRepository.findAllSettings();
}

export async function getLanServerConfig() {
  return lanMultiplayerService.getLanServerConfig();
}

export async function updateLanServerConfig(payload, updatedBy) {
  return lanMultiplayerService.updateLanServerConfig(payload, updatedBy);
}

export async function getActiveRoomCount() {
  return adminRepository.countActiveGameSessions();
}

export async function updateRoomQuestionMinimum(minimum, updatedBy) {
  return adminRepository.updateSetting('room_question_minimum', { minimum }, updatedBy);
}

export async function updateRoomCaps(caps, updatedBy) {
  return adminRepository.updateRoomCaps(caps, updatedBy);
}

export async function updateScheduledAccess(payload, updatedBy) {
  const value = {
    enabled: Boolean(payload.enabled),
    scope: payload.enabled ? payload.scope : null,
    start_time: payload.enabled ? payload.startTime : null,
    end_time: payload.enabled ? payload.endTime : null,
  };
  return adminRepository.updateSetting('scheduled_access', value, updatedBy);
}

export async function toggleFinalDefenseMode(enabled, updatedBy) {
  return adminRepository.updateSetting(
    'final_defense_mode',
    { enabled },
    updatedBy
  );
}

export async function grantRole(targetUserId, role, grantedBy) {
  try {
    await roleRepository.changeRole(targetUserId, role, 'grant', grantedBy);
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /current Developer actor/i.test(error.message) ? 403
        : /user not found/i.test(error.message) ? 404
        : /already holds|Developer and Teacher|Panelist|role conflict/i.test(error.message) ? 409 : 422;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function revokeRole(targetUserId, role, revokedBy) {
  try {
    await roleRepository.changeRole(targetUserId, role, 'revoke', revokedBy);
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /current Developer actor/i.test(error.message) ? 403
        : /user not found|does not hold/i.test(error.message) ? 404
        : /last Developer|last assigned role|inherited role|Panelist|role conflict|Resolve the Developer/i.test(error.message) ? 409 : 422;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function replaceRole(targetUserId, fromRole, toRole, replacedBy) {
  try {
    await roleRepository.replaceRole(targetUserId, fromRole, toRole, replacedBy);
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /current Developer actor/i.test(error.message) ? 403
        : /user not found|does not hold/i.test(error.message) ? 404
        : /last Developer|already holds|already assigned|Panelist|role conflict|cannot coexist/i.test(error.message) ? 409
        : 422;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function searchUsers(query) {
  return userService.searchUsers(query, { includeRoles: true });
}

export async function getUserRoles(targetUserId) {
  return roleRepository.findRolesByUserId(targetUserId);
}

export async function deleteCompletedGameSession(targetSessionId) {
  const sessionId = String(targetSessionId ?? '').trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
    throw new AppError('A valid game session ID is required.', 422);
  }

  try {
    const result = await profileRepository.deleteCompletedGameSession(sessionId);
    if (!result) throw new AppError('Game session not found.', 404);
    return {
      sessionId: result.deleted_session_id,
      participantCount: Number(result.deleted_participant_count ?? 0),
      deletedResultCount: Number(result.deleted_result_count ?? 0),
      deletedHistoryCount: Number(result.deleted_history_count ?? 0),
    };
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /not found|not present/i.test(error.message) ? 404 : 409;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function getUserGameHistory(targetUserId, limit = 100) {
  const userId = String(targetUserId ?? '').trim();
  if (!userId) throw new AppError('User ID is required.', 422);

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) throw new AppError('User profile not found.', 404);

  return profileRepository.findQuizHistory(userId, Math.min(Math.max(Number(limit) || 100, 1), 100), 0);
}

export async function deleteUserGameHistory(targetUserId) {
  const userId = String(targetUserId ?? '').trim();
  if (!userId) throw new AppError('User ID is required.', 422);

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) throw new AppError('User profile not found.', 404);

  const deletedCount = await profileRepository.deleteQuizHistoryForUser(userId);
  return { userId, deletedCount };
}

export async function deleteUserAccount(targetUserId, actorUserId) {
  const userId = String(targetUserId ?? '').trim();
  if (!userId) throw new AppError('User ID is required.', 422);
  if (userId === actorUserId) throw new AppError('You cannot delete your own Developer account.', 403);

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, email, username, display_name')
    .eq('id', userId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) throw new AppError('User profile not found.', 404);

  const roles = await roleRepository.findRoleNamesByUserId(userId);
  if (roles.includes(Roles.DEVELOPER)) {
    throw new AppError('Developer accounts are protected and cannot be deleted.', 409);
  }

  try {
    await firebaseAuth.getUser(userId);
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      throw new AppError('The connected Firebase Authentication account was not found. No account data was changed.', 404);
    }
    throw error;
  }

  await firebaseAuth.updateUser(userId, { disabled: true });
  await firebaseAuth.revokeRefreshTokens(userId);

  try {
    const { error } = await supabase.rpc('anonymize_deleted_user', { p_user_id: userId });
    if (error) throw error;
  } catch (error) {
    try { await firebaseAuth.updateUser(userId, { disabled: false }); } catch (restoreError) {
      console.error('[admin-delete] Failed to restore Firebase account after database cleanup failed.', restoreError);
    }
    if (error.code === 'P0001') {
      throw new AppError(error.message, /Developer role/i.test(error.message) ? 409 : 422);
    }
    throw error;
  }

  try {
    await firebaseAuth.deleteUser(userId);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') {
      console.error('[admin-delete] Profile was anonymized but Firebase Auth deletion failed.', { userId, code: error.code });
      throw new AppError('The profile has been anonymized and sign-in disabled, but Firebase Authentication deletion did not finish. Retry deletion using this User ID.', 503, 'AUTH_DELETE_INCOMPLETE');
    }
  }

  try {
    await disconnectUserSockets(userId, { reason: 'account_deleted', message: 'Your account was deleted by an administrator. Please sign in again.' });
  } catch (error) {
    console.error('[admin-delete] Account was deleted but one or more sockets could not be disconnected.', { userId, message: error?.message });
  }
  return { userId, deleted: true };
}

export async function getScheduledAccess() {
  const setting = await adminRepository.findSettingByKey('scheduled_access');
  return setting.value;
}

export async function getFinalDefenseMode() {
  const setting = await adminRepository.findSettingByKey('final_defense_mode');
  return { enabled: Boolean(setting.value?.enabled) };
}
