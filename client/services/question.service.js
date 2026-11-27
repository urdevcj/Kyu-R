import api from "./api";

export async function getQuestionsByQuiz(quizId) {
  return api.get(`/quizzes/${quizId}/questions`);
}

export async function getQuestionById(quizId, questionId) {
  return api.get(`/quizzes/${quizId}/questions/${questionId}`);
}

export async function createQuestion(quizId, data) {
  return api.post(`/quizzes/${quizId}/questions`, data);
}

export async function updateQuestion(quizId, questionId, data) {
  return api.patch(`/quizzes/${quizId}/questions/${questionId}`, data);
}

export async function deleteQuestion(quizId, questionId) {
  return api.delete(`/quizzes/${quizId}/questions/${questionId}`);
}

export async function reorderQuestions(quizId, orderedIds) {
  return api.patch(`/quizzes/${quizId}/questions/reorder`, { orderedIds });
}

export async function validateQuestion(quizId, questionId) {
  return api.post(`/quizzes/${quizId}/questions/${questionId}/validate`);
}

export async function bulkCreateQuestions(quizId, questions) {
  return api.post(`/quizzes/${quizId}/questions/bulk`, { questions });
}