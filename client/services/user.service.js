import api from './api';

export async function getMyProfile() {
  return api.get('/users/me');
}

export async function updateMyProfile(data) {
  return api.patch('/users/me', data);
}

export async function changeUsername(username) {
  return api.patch('/users/me/username', { username });
}

export async function getMyRoles() {
  return api.get('/users/me/roles');
}

export async function getPublicProfile(userId) {
  return api.get(`/users/${userId}`);
}

export async function searchUsers(query) {
  const search = String(query ?? '').trim();
  if (!search) return [];
  const params = new URLSearchParams({ q: search }).toString();
  return api.get(`/users/search?${params}`);
}