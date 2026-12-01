import * as panelistRepository from '../repositories/panelist.repository.js';
import * as roleRepository     from '../repositories/role.repository.js';
import { AppError }            from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function getPanelists() {
  const panelists = (await panelistRepository.findAllPanelists()).filter(
    (row) => !String(row.users?.email ?? '').toLowerCase().endsWith('@deleted.invalid')
  );
  const fallbacks = await resolveAvatarFallbacks(panelists.map((row) => row.users).filter(Boolean));
  return panelists.map((row) => ({
    ...row,
    users: row.users ? {
      username: row.users.username,
      display_name: row.users.display_name,
      avatar_url: row.users.avatar_url,
      googlePhotoUrl: fallbacks.get(String(row.users.id))?.googlePhotoUrl ?? null,
    } : null,
  }));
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

  try {
    return await panelistRepository.assignPanelist(targetUserId, grantedBy);
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /current Developer actor/i.test(error.message) ? 403
        : /cap has been reached/i.test(error.message) ? 422 : 409;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function revokePanelist(targetUserId, grantedBy) {
  const currentRoles = await roleRepository.findRoleNamesByUserId(targetUserId);

  if (!currentRoles.includes('Panelist')) {
    throw new AppError('User does not hold the Panelist role.', 404);
  }

  try {
    await panelistRepository.revokePanelist(targetUserId, grantedBy);
  } catch (error) {
    if (error.code === 'P0001') {
      const status = /current Developer actor/i.test(error.message) ? 403 : 409;
      throw new AppError(error.message, status);
    }
    throw error;
  }
}

export async function isPanelist(userId) {
  const roles = await roleRepository.findRoleNamesByUserId(userId);
  return roles.includes('Panelist');
}