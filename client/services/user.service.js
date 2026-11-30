import api from './api';

export async function getMyProfile(token) {
  return api.get('/users/me', token);
}

export async function updateMyProfile(data) {
  return api.patch('/users/me', data);
}

export async function changeUsername(username) {
  return api.patch('/users/me/username', { username });
}

export async function getMyRoles(token) {
  return api.get('/users/me/roles', token);
}

export async function getPublicProfile(userId) {
  const data = await api.get(`/users/${userId}`);
  return data?.user ?? data;
}

export async function searchUsers(query) {
  const search = String(query ?? '').trim();
  if (!search) return [];
  const params = new URLSearchParams({ q: search }).toString();
  const data = await api.get(`/users/search?${params}`);
  return data?.users ?? [];
}
export async function getMyQuizHistory(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/users/me/history${query ? `?${query}` : ""}`);
}
