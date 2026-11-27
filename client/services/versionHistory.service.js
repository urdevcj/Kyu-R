import api from "./api";

export async function getVersionHistory(quizId) {
  return api.get(`/quizzes/${quizId}/versions`);
}

export async function getVersionById(quizId, versionId) {
  return api.get(`/quizzes/${quizId}/versions/${versionId}`);
}

export async function revertToVersion(quizId, versionId) {
  return api.post(`/quizzes/${quizId}/versions/${versionId}/revert`);
}