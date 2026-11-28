import api from "./api";

export async function getPublishedQuizzes(params = {}) {
  const normalizedParams = { ...params };
  if (normalizedParams.subject !== undefined && normalizedParams.subjectId === undefined) {
    normalizedParams.subjectId = normalizedParams.subject;
    delete normalizedParams.subject;
  }
  const query = new URLSearchParams(normalizedParams).toString();
  return api.get(`/quizzes${query ? `?${query}` : ""}`);
}

export async function getQuizById(quizId) {
  return api.get(`/quizzes/${quizId}`);
}

export async function getMyQuizzes(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/quizzes/mine${query ? `?${query}` : ""}`);
}

export async function createQuiz(data) {
  return api.post("/quizzes", data);
}

export async function updateQuiz(quizId, data) {
  return api.patch(`/quizzes/${quizId}`, data);
}

export async function publishQuiz(quizId) {
  return api.post(`/quizzes/${quizId}/publish`);
}

export async function unpublishQuiz(quizId) {
  return api.post(`/quizzes/${quizId}/unpublish`);
}

export async function deleteQuiz(quizId) {
  return api.delete(`/quizzes/${quizId}`);
}

export async function validateQuiz(quizId) {
  return api.post(`/quizzes/${quizId}/validate`);
}

export async function duplicateQuiz(quizId) {
  return api.post(`/quizzes/${quizId}/duplicate`);
}

export async function getQuizForRoom(quizId) {
  return api.get(`/quizzes/${quizId}/room`);
}

export async function removeQuiz(quizId) {
  return deleteQuiz(quizId);
}
