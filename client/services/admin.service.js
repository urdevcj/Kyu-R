import api from './api';

// Role management
export async function grantRole(userId, role) {
  return api.post('/admin/users/roles/grant', { userId, role });
}

export async function revokeRole(userId, role) {
  return api.post('/admin/users/roles/revoke', { userId, role });
}

export async function getUserRoles(userId) {
  return api.get(`/admin/users/${userId}/roles`);
}

// Settings
export async function getSettings() {
  return api.get('/admin/settings');
}

export async function getScheduledAccess() {
  return api.get('/admin/settings/scheduled-access');
}

export async function updateScheduledAccess(data) {
  return api.patch('/admin/settings/scheduled-access', data);
}

export async function getRoomCaps() {
  return api.get('/admin/settings');
}

export async function updateRoomCaps(data) {
  return api.patch('/admin/settings/room-caps', data);
}

export async function getFinalDefenseStatus() {
  return api.get('/admin/settings/final-defense-mode');
}

export async function toggleFinalDefense(enabled) {
  return api.patch('/admin/settings/final-defense-mode', { enabled });
}

// Convenience aliases used by hooks
export async function setFinalDefenseMode(enabled) {
  return toggleFinalDefense(enabled);
}

export async function updateRoomCapSettings(data) {
  return updateRoomCaps(data);
}

// Panelists
export async function getPanelistList() {
  return api.get('/admin/panelists');
}

export async function addPanelist(userId) {
  return api.post('/admin/panelists/assign', { userId });
}

export async function removePanelist(userId) {
  return api.post('/admin/panelists/revoke', { userId });
}

// Testing allowlist
export async function getTestingAllowlist() {
  return api.get('/admin/allowlist');
}

export async function addToAllowlist(userId) {
  return api.post('/admin/allowlist/add', { userId });
}

export async function removeFromAllowlist(userId) {
  return api.post('/admin/allowlist/remove', { userId });
}