import * as adminRepository from '../repositories/admin.repository.js';
import { AppError }         from '../middleware/errorHandler.js';

export async function getFinalDefenseMode() {
  return adminRepository.findSettingByKey('final_defense_mode');
}

export async function toggleFinalDefenseMode(enabled, updatedBy) {
  if (typeof enabled !== 'boolean') {
    throw new AppError('Final Defense Mode state must be a boolean.', 422);
  }

  return adminRepository.updateSetting(
    'final_defense_mode',
    { enabled },
    updatedBy
  );
}

export async function isFinalDefenseModeEnabled() {
  const setting = await adminRepository.findSettingByKey('final_defense_mode');
  return setting.value.enabled === true;
}