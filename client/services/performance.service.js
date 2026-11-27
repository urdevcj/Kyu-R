import api from "./api";

export async function getMyPerformance() {
  return api.get("/performance/me");
}

export async function getMySubjectAccuracy() {
  return api.get("/performance/me/subjects");
}

export async function getMyImprovementTrend(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/performance/me/trend${query ? `?${query}` : ""}`);
}

export async function getMyWeakTopics() {
  return api.get("/performance/me/weak-topics");
}

export async function getMyInsights() {
  return api.get("/performance/me/insights");
}

export async function getResearchPerformance(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/performance/research${query ? `?${query}` : ""}`);
}

export async function getPlayerPerformance(userId) {
  return api.get(`/performance/players/${userId}`);
}