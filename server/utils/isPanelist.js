import { Roles } from './roles.js';

export function isPanelist(userRoles) {
  return userRoles.includes('Panelist');
}

export function hasDefenseAccess(userRoles, finalDefenseModeEnabled) {
  return isPanelist(userRoles) && finalDefenseModeEnabled;
}

export function resolveEffectiveTier(userRoles, finalDefenseModeEnabled) {
  if (hasDefenseAccess(userRoles, finalDefenseModeEnabled)) {
    return Roles.TEACHER;
  }

  if (isPanelist(userRoles)) {
    return Roles.TEACHER;
  }

  return null;
}