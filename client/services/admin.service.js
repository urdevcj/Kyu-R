import api from "./api";

export async function getUsers(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/admin/users${query ? `?${query}` : ""}`);
}

export async function getUserById(userId) {
  return api.get(`/admin/users/${userId}`);
}

export async function grantRole(userId, role) {
  return api.post(`/admin/users/${userId}/roles`, { role });
}

export async function revokeRole(userId, role) {
  return api.delete(`/admin/users/${userId}/roles/${role}`);
}

export async function getPlatformSettings() {
  return api.get("/admin/settings");
}

export async function updatePlatformSettings(data) {
  return api.patch("/admin/settings", data);
}

export async function getScheduledAccess() {
  return api.get("/admin/settings/scheduled-access");
}

export async function updateScheduledAccess(data) {
  return api.patch("/admin/settings/scheduled-access", data);
}

export async function getFinalDefenseStatus() {
  return api.get("/admin/settings/final-defense");
}

export async function toggleFinalDefense(enabled) {
  return api.patch("/admin/settings/final-defense", { enabled });
}

export async function getPanelistList() {
  return api.get("/admin/panelists");
}

export async function addPanelist(userId) {
  return api.post("/admin/panelists", { userId });
}

export async function removePanelist(userId) {
  return api.delete(`/admin/panelists/${userId}`);
}

export async function getTestingAllowlist() {
  return api.get("/admin/testing-allowlist");
}

export async function addToTestingAllowlist(userId) {
  return api.post("/admin/testing-allowlist", { userId });
}

export async function removeFromTestingAllowlist(userId) {
  return api.delete(`/admin/testing-allowlist/${userId}`);
}

export async function getRoomCapSettings() {
  return api.get("/admin/settings/room-caps");
}

export async function updateRoomCapSettings(data) {
  return api.patch("/admin/settings/room-caps", data);
}

export async function setFinalDefenseMode(enabled) {
  return toggleFinalDefense(enabled);
}

export async function updateRoomCaps(data) {
  return updateRoomCapSettings(data);
}

export async function addToAllowlist(userId) {
  return addToTestingAllowlist(userId);
}

export async function removeFromAllowlist(userId) {
  return removeFromTestingAllowlist(userId);
}
