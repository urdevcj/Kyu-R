import api from "./api";

export async function getSessionResult(sessionId) {
  return api.get(`/results/${sessionId}`);
}

export async function getMyResults(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/results/me${query ? `?${query}` : ""}`);
}

export async function getResultsByQuiz(quizId, params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/results/quiz/${quizId}${query ? `?${query}` : ""}`);
}

export async function getResultsByRoom(roomId) {
  return api.get(`/results/room/${roomId}`);
}

export async function getResearchResults(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/results/research${query ? `?${query}` : ""}`);
}