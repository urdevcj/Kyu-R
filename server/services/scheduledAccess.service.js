import * as adminRepository from '../repositories/admin.repository.js';
import { isWithinWindow }   from '../utils/pstTime.js';
import { AppError }         from '../middleware/errorHandler.js';

export async function getScheduledAccess() {
  return adminRepository.findSettingByKey('scheduled_access');
}

export async function updateScheduledAccess(payload, updatedBy) {
  const { enabled, scope, startTime, endTime } = payload;

  if (enabled && (!scope || !startTime || !endTime)) {
    throw new AppError(
      'Scope, start time, and end time are required when enabling Scheduled Access.',
      422
    );
  }

  if (enabled && startTime >= endTime) {
    throw new AppError('Start time must be before end time.', 422);
  }

  return adminRepository.updateSetting(
    'scheduled_access',
    { enabled, scope: scope ?? null, start_time: startTime ?? null, end_time: endTime ?? null },
    updatedBy
  );
}

export async function isAccessAllowed(scope) {
  const setting = await adminRepository.findSettingByKey('scheduled_access');
  const value   = setting.value;

  if (value.enabled === false) return true;
  if (value.enabled !== true) {
    throw new AppError('Scheduled Access is misconfigured. Please contact an administrator.', 503);
  }
  if (!['multiplayer', 'platform_wide'].includes(value.scope)) {
    throw new AppError('Scheduled Access is misconfigured. Please contact an administrator.', 503);
  }
  if (value.scope !== scope && value.scope !== 'platform_wide') return true;

  return isWithinWindow(value.start_time, value.end_time);
}