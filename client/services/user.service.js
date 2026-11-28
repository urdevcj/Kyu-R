import api from "./api";

export async function getMyProfile() {
  return api.get("/users/me");
}

export async function updateMyProfile(data) {
  return api.patch("/users/me", data);
}

export function getMyRoles(token) {
  return api.get("/users/me/roles", token);
}

export async function getUserByUsername(username) {
  return api.get(`/users/${username}`);
}

export async function getMyQuizHistory(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/users/me/history${query ? `?${query}` : ""}`);
}

export async function getMySavedQuizzes(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/users/me/saved${query ? `?${query}` : ""}`);
}

export async function saveQuiz(quizId) {
  return api.post(`/users/me/saved/${quizId}`);
}

export async function unsaveQuiz(quizId) {
  return api.delete(`/users/me/saved/${quizId}`);
}

export async function checkQuizSaved(quizId) {
  return api.get(`/users/me/saved/${quizId}/status`);
}

export async function searchUsers(query) {
  const search = String(query ?? "").trim();
  if (!search) return [];
  const params = new URLSearchParams({ q: search }).toString();
  return api.get(`/users/search?${params}`);
}
