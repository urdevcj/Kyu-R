import api from './api';

export async function getCollaborators(quizId) {
  return api.get(`/quizzes/${quizId}/collaborators`);
}

export async function inviteCollaborator(quizId, data) {
  return api.post(`/quizzes/${quizId}/collaborators`, data);
}

export async function removeCollaborator(quizId, userId) {
  return api.delete(`/quizzes/${quizId}/collaborators/${userId}`);
}

export async function transferOwnership(quizId, userId) {
  return api.post(`/quizzes/${quizId}/collaborators/transfer`, { userId });
}