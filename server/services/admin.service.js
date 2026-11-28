import * as adminRepository from '../repositories/admin.repository.js';
import * as roleRepository  from '../repositories/role.repository.js';
import { Roles }            from '../utils/roles.js';
import { AppError }         from '../middleware/errorHandler.js';

export async function getSettings() {
  return adminRepository.findAllSettings();
}

export async function updateRoomCaps(caps, updatedBy) {
  const current = await adminRepository.findSettingByKey('room_caps');
  const updated = { ...current.value, ...caps };
  return adminRepository.updateSetting('room_caps', updated, updatedBy);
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
  const currentRoles = await roleRepository.findRoleNamesByUserId(targetUserId);

  if (currentRoles.includes(role)) {
    throw new AppError(`User already holds the ${role} role.`, 409);
  }

  // Student and Teacher are mutually exclusive.
  if (role === Roles.TEACHER && currentRoles.includes(Roles.STUDENT)) {
    await roleRepository.revokeRole(targetUserId, Roles.STUDENT);
  }

  if (role === Roles.STUDENT && currentRoles.includes(Roles.TEACHER)) {
    await roleRepository.revokeRole(targetUserId, Roles.TEACHER);
  }

  // Researcher and Developer auto-assign Student if not already present.
  if (
    (role === Roles.RESEARCHER || role === Roles.DEVELOPER) &&
    !currentRoles.includes(Roles.STUDENT)
  ) {
    await roleRepository.assignRole(targetUserId, Roles.STUDENT, grantedBy);
  }

  // Developer auto-assigns Researcher if not already present.
  if (role === Roles.DEVELOPER && !currentRoles.includes(Roles.RESEARCHER)) {
    await roleRepository.assignRole(targetUserId, Roles.RESEARCHER, grantedBy);
  }

  return roleRepository.assignRole(targetUserId, role, grantedBy);
}

export async function revokeRole(targetUserId, role, revokedBy) {
  const currentRoles = await roleRepository.findRoleNamesByUserId(targetUserId);

  if (!currentRoles.includes(role)) {
    throw new AppError(`User does not hold the ${role} role.`, 404);
  }

  // Student cannot be revoked if it is the account's only role.
  if (role === Roles.STUDENT && currentRoles.length === 1) {
    throw new AppError('Cannot revoke Student from an account with no other roles.', 422);
  }

  await roleRepository.revokeRole(targetUserId, role);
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
