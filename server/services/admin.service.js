import * as adminRepository from '../repositories/admin.repository.js';
import * as roleRepository  from '../repositories/role.repository.js';
import { Roles }            from '../utils/roles.js';
import { AppError }         from '../middleware/errorHandler.js';

export async function getSettings() {
  return adminRepository.findAllSettings();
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
        : /already holds/i.test(error.message) ? 409 : 422;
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
        : /last Developer/i.test(error.message) ? 409 : 422;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function getUserRoles(targetUserId) {
  return roleRepository.findRolesByUserId(targetUserId);
}

export async function getScheduledAccess() {
  const setting = await adminRepository.findSettingByKey('scheduled_access');
  return setting.value;
}

export async function getFinalDefenseMode() {
  const setting = await adminRepository.findSettingByKey('final_defense_mode');
  return { enabled: Boolean(setting.value?.enabled) };
}
