import * as adminRepository from '../repositories/admin.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import * as testingAllowlistRepository from '../repositories/testingAllowlist.repository.js';
import { Roles, resolveHighestRole } from '../utils/roles.js';
import { hasDefenseAccess } from '../utils/isPanelist.js';
import { isWithinWindow } from '../utils/pstTime.js';
import { AppError } from '../middleware/errorHandler.js';

export async function assertCanJoinMultiplayer(userId) {
  const roles = await roleRepository.findRoleNamesByUserId(userId);
  const highestRole = resolveHighestRole(roles);

  const defenseSetting = await adminRepository.findSettingByKey('final_defense_mode');
  if (typeof defenseSetting.value?.enabled !== 'boolean') {
    throw new AppError('Final Defense Mode is misconfigured. Please contact an administrator.', 503);
  }

  if (
    defenseSetting.value.enabled === true
    && highestRole !== Roles.DEVELOPER
    && highestRole !== Roles.RESEARCHER
    && !hasDefenseAccess(roles, true)
  ) {
    const allowlisted = await testingAllowlistRepository.isUserAllowlisted(userId);
    if (!allowlisted) {
      throw new AppError(
        'Multiplayer access is restricted during Final Defense Mode. Contact an administrator if you need testing access.',
        403,
        'FINAL_DEFENSE_RESTRICTED'
      );
    }
  }

  const scheduledSetting = await adminRepository.findSettingByKey('scheduled_access');
  const scheduled = scheduledSetting.value ?? {};
  if (typeof scheduled.enabled !== 'boolean') {
    throw new AppError('Scheduled Access is misconfigured. Please contact an administrator.', 503);
  }
  if (
    scheduled.enabled === true
    && !['multiplayer', 'platform_wide'].includes(scheduled.scope)
  ) {
    throw new AppError('Scheduled Access is misconfigured. Please contact an administrator.', 503);
  }
  if (
    scheduled.enabled === true
    && (scheduled.scope === 'multiplayer' || scheduled.scope === 'platform_wide')
    && highestRole !== Roles.DEVELOPER
    && highestRole !== Roles.RESEARCHER
    && !isWithinWindow(scheduled.start_time, scheduled.end_time)
  ) {
    throw new AppError('This feature is currently unavailable outside the scheduled access window.', 403);
  }

  return true;
}
