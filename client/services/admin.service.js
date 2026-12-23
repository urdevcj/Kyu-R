import api from './api';

export async function grantRole(userId, role) { return api.post('/admin/users/roles/grant', { userId, role }); }
export async function revokeRole(userId, role) { return api.post('/admin/users/roles/revoke', { userId, role }); }
export async function replaceRole(userId, fromRole, toRole) { return api.post('/admin/users/roles/replace', { userId, fromRole, toRole }); }
export async function searchUsers(query) {
  const search = String(query ?? '').trim();
  if (!search) return [];
  const params = new URLSearchParams({ q: search }).toString();
  const data = await api.get(`/admin/users/search?${params}`);
  return data?.users ?? [];
}
export async function getUserRoles(userId) { return api.get(`/admin/users/${userId}/roles`); }

export async function getSettings() { return api.get('/admin/settings'); }

export async function getLanServerConfig() {
  const response = await api.get('/admin/settings/lan-server');
  return response?.config ?? null;
}

export async function updateLanServerConfig(config) {
  const response = await api.patch('/admin/settings/lan-server', config);
  return response?.config ?? null;
}

export async function getActiveRoomCount() {
  const response = await api.get('/admin/rooms/active-count');
  return Number(response?.activeRooms ?? 0);
}

function normalizeSettingsResponse(response) {
  const rows = response?.settings ?? [];
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const scheduled = values.scheduled_access ?? {};
  return {
    roomCaps: values.room_caps ? {
      studentCap: values.room_caps.student ?? values.room_caps.studentCap ?? 5,
      teacherCap: values.room_caps.teacher ?? values.room_caps.teacherCap ?? 10,
    } : null,
    scheduledAccess: {
      enabled: Boolean(scheduled.enabled),
      scope: scheduled.scope ?? null,
      startTime: scheduled.start_time ?? scheduled.startTime ?? null,
      endTime: scheduled.end_time ?? scheduled.endTime ?? null,
    },
    finalDefenseEnabled: Boolean(values.final_defense_mode?.enabled),
  };
}

export async function getPlatformSettings() {
  return normalizeSettingsResponse(await getSettings());
}

export async function updatePlatformSettings(data) {
  const updates = [];
  if (data?.roomCaps) updates.push(updateRoomCaps(data.roomCaps));
  if (data?.scheduledAccess) updates.push(updateScheduledAccess(data.scheduledAccess));
  if (typeof data?.finalDefenseEnabled === 'boolean') updates.push(toggleFinalDefense(data.finalDefenseEnabled));
  await Promise.all(updates);
  return getPlatformSettings();
}

export async function getScheduledAccess() {
  const data = await api.get('/admin/settings/scheduled-access');
  return {
    enabled: Boolean(data?.enabled),
    scope: data?.scope ?? null,
    startTime: data?.start_time ?? data?.startTime ?? null,
    endTime: data?.end_time ?? data?.endTime ?? null,
  };
}

export async function updateScheduledAccess(data) {
  const payload = {
    enabled: Boolean(data?.enabled),
    scope: data?.scope ?? null,
    startTime: data?.startTime ?? null,
    endTime: data?.endTime ?? null,
  };
  const result = await api.patch('/admin/settings/scheduled-access', payload);
  return {
    enabled: Boolean(result?.enabled),
    scope: result?.scope ?? null,
    startTime: result?.start_time ?? result?.startTime ?? null,
    endTime: result?.end_time ?? result?.endTime ?? null,
  };
}

export async function getRoomQuestionMinimum() {
  const response = await getSettings();
  const setting = (response?.settings ?? []).find((row) => row.key === 'room_question_minimum');
  return Number(setting?.value?.minimum ?? 50);
}

export async function updateRoomQuestionMinimum(minimum) {
  const response = await api.patch('/admin/settings/room-question-minimum', { minimum });
  return Number(response?.setting?.value?.minimum ?? response?.setting?.minimum ?? minimum);
}

export async function getRoomCapSettings() {
  const settings = await getPlatformSettings();
  return settings.roomCaps;
}
export async function getRoomCaps() { return getRoomCapSettings(); }
export async function updateRoomCaps(data) {
  const payload = {
    ...(data?.studentCap !== undefined ? { student: data.studentCap } : {}),
    ...(data?.teacherCap !== undefined ? { teacher: data.teacherCap } : {}),
    ...(data?.student !== undefined ? { student: data.student } : {}),
    ...(data?.teacher !== undefined ? { teacher: data.teacher } : {}),
  };
  const result = await api.patch('/admin/settings/room-caps', payload);
  const value = result?.setting?.value ?? result?.setting ?? result;
  return { studentCap: value?.student ?? value?.studentCap ?? 5, teacherCap: value?.teacher ?? value?.teacherCap ?? 10 };
}
export async function updateRoomCapSettings(data) { return updateRoomCaps(data); }

export async function getFinalDefenseStatus() { return api.get('/admin/settings/final-defense-mode'); }
export async function toggleFinalDefense(enabled) { return api.patch('/admin/settings/final-defense-mode', { enabled }); }
export async function setFinalDefenseMode(enabled) { return toggleFinalDefense(enabled); }

export async function getPanelistList() {
  const data = await api.get('/admin/panelists');
  return (data?.panelists ?? []).map((entry) => ({
    userId: entry.user_id,
    username: entry.users?.username ?? null,
    displayName: entry.users?.display_name ?? null,
    avatarUrl: entry.users?.avatar_url ?? null,
    googlePhotoUrl: entry.users?.googlePhotoUrl ?? null,
    addedAt: entry.granted_at,
  }));
}
export async function addPanelist(userId) { return api.post('/admin/panelists/assign', { userId }); }
export async function removePanelist(userId) { return api.post('/admin/panelists/revoke', { userId }); }
export async function getTestingAllowlist() {
  const data = await api.get('/admin/allowlist');
  return (data?.allowlist ?? []).map((entry) => ({
    userId: entry.user_id,
    username: entry.users?.username ?? null,
    displayName: entry.users?.display_name ?? null,
    avatarUrl: entry.users?.avatar_url ?? null,
    googlePhotoUrl: entry.users?.googlePhotoUrl ?? null,
    addedAt: entry.granted_at,
  }));
}
export async function addToAllowlist(userId) { return api.post('/admin/allowlist/add', { userId }); }
export async function removeFromAllowlist(userId) { return api.post('/admin/allowlist/remove', { userId }); }
export async function addToTestingAllowlist(userId) { return addToAllowlist(userId); }
export async function removeFromTestingAllowlist(userId) { return removeFromAllowlist(userId); }

export async function deleteUserAccount(userId) {
  return api.deleteWithBody(`/admin/users/${encodeURIComponent(userId)}`, { confirmation: "DELETE" });
}

export async function deleteUserGameHistory(userId) {
  return api.delete(`/admin/users/${encodeURIComponent(userId)}/history`);
}

export async function deleteCompletedGameSession(sessionId) {
  return api.delete(`/admin/sessions/${encodeURIComponent(sessionId)}`);
}

export async function getUserGameHistory(userId, limit = 100) {
  const response = await api.get(`/admin/users/${encodeURIComponent(userId)}/history?limit=${limit}`);
  return response?.history ?? [];
}
