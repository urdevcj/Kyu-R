import api from './api';

export async function getPublishedQuizzes(params = {}) {
  const normalized = { ...params };
  if (normalized.subject !== undefined && normalized.subjectId === undefined) {
    normalized.subjectId = normalized.subject;
    delete normalized.subject;
  }
  const page = Math.max(1, Number.parseInt(normalized.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(normalized.limit, 10) || 20));
  delete normalized.page;
  normalized.limit = limit;
  normalized.offset = (page - 1) * limit;
  const query = new URLSearchParams(normalized).toString();
  const data = await api.get(`/quizzes${query ? `?${query}` : ''}`);
  const quizzes = data?.quizzes ?? [];
  const total = Number(data?.total ?? quizzes.length);
  return { quizzes, total, hasMore: page * limit < total };
}

export async function getQuizById(quizId) {
  const data = await api.get(`/quizzes/${quizId}`);
  return data?.quiz ?? data;
}

export async function getMyQuizzes(params = {}) {
  const query = new URLSearchParams(params).toString();
  const data = await api.get(`/quizzes/mine${query ? `?${query}` : ''}`);
  return data?.quizzes ?? [];
}

export async function createQuiz(data) {
  const result = await api.post('/quizzes', data);
  return result?.quiz ?? result;
}

export async function updateQuiz(quizId, data) {
  const result = await api.patch(`/quizzes/${quizId}`, data);
  return result?.quiz ?? result;
}

export async function publishQuiz(quizId) {
  const result = await api.post(`/quizzes/${quizId}/publish`);
  return result?.quiz ?? result;
}

export async function unpublishQuiz(quizId) {
  const result = await api.post(`/quizzes/${quizId}/unpublish`);
  return result?.quiz ?? result;
}

export async function deleteQuiz(quizId) {
  return api.delete(`/quizzes/${quizId}`);
}

export async function removeQuiz(quizId) {
  return deleteQuiz(quizId);
}
