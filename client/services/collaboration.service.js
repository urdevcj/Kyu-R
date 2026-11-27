import api from "./api";

export async function getCollaborators(quizId) {
  return api.get(`/quizzes/${quizId}/collaborators`);
}

export async function inviteCollaborator(quizId, data) {
  return api.post(`/quizzes/${quizId}/collaborators`, data);
}

export async function removeCollaborator(quizId, userId) {
  return api.delete(`/quizzes/${quizId}/collaborators/${userId}`);
}

export async function acceptCollaborationInvite(quizId) {
  return api.post(`/quizzes/${quizId}/collaborators/accept`);
}

export async function declineCollaborationInvite(quizId) {
  return api.post(`/quizzes/${quizId}/collaborators/decline`);
}

export async function getCollaborationLocks(quizId) {
  return api.get(`/quizzes/${quizId}/collaborators/locks`);
}

export async function acquireLock(quizId, questionId) {
  return api.post(`/quizzes/${quizId}/collaborators/locks/${questionId}`);
}

export async function releaseLock(quizId, questionId) {
  return api.delete(`/quizzes/${quizId}/collaborators/locks/${questionId}`);
}