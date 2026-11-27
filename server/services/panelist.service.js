import * as panelistRepository from '../repositories/panelist.repository.js';
import * as roleRepository     from '../repositories/role.repository.js';
import { AppError }            from '../middleware/errorHandler.js';

export async function getPanelists() {
  return panelistRepository.findAllPanelists();
}

export async function assignPanelist(targetUserId, grantedBy) {
  const currentRoles = await roleRepository.findRoleNamesByUserId(targetUserId);

  if (!currentRoles.includes('Teacher')) {
    throw new AppError('Panelist can only be assigned to accounts that hold the Teacher role.', 422);
  }

  if (currentRoles.includes('Panelist')) {
    throw new AppError('User is already a Panelist.', 409);
  }

  const capReached = await panelistRepository.isPanelistCapReached();

  if (capReached) {
    throw new AppError('The Panelist cap has been reached. Maximum 6 Panelist accounts are allowed.', 422);
  }

  return panelistRepository.assignPanelist(targetUserId, grantedBy);
}

export async function revokePanelist(targetUserId) {
  const currentRoles = await roleRepository.findRoleNamesByUserId(targetUserId);

  if (!currentRoles.includes('Panelist')) {
    throw new AppError('User does not hold the Panelist role.', 404);
  }

  await panelistRepository.revokePanelist(targetUserId);
}

export async function isPanelist(userId) {
  const roles = await roleRepository.findRoleNamesByUserId(userId);
  return roles.includes('Panelist');
}