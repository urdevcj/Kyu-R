import api from "./api";

export async function getReviewSession(sessionId) {
  return api.get(`/review/${sessionId}`);
}

export async function getIncorrectAnswers(sessionId) {
  return api.get(`/review/${sessionId}/incorrect`);
}

export async function getQuestionReview(sessionId, questionId) {
  return api.get(`/review/${sessionId}/questions/${questionId}`);
}