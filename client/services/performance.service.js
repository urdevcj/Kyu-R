import api from './api';

export async function getGlobalLeaderboard(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/performance/leaderboard${query ? `?${query}` : ''}`);
}

export async function getMyPerformance() {
  return api.get('/performance/me');
}

export async function getMySubjectAccuracy() {
  return api.get('/performance/me/subjects');
}

export async function getMyImprovementTrend(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/performance/me/trend${query ? `?${query}` : ''}`);
}

export async function getMyWeakTopics() {
  return api.get('/performance/me/weak-topics');
}

export async function getMyInsights() {
  return api.get('/performance/me/insights');
}

// Admin only — returns all performance records across all users.
export async function getAllPerformanceRecords(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/performance/all${query ? `?${query}` : ''}`);
}

export async function getResearchSummary() {
  const data = await api.get('/performance/research');
  return data?.data ?? data;
}

export async function getPlayerPerformance(userId) {
  const data = await api.get(`/performance/users/${encodeURIComponent(userId)}`);
  return data?.performance ?? data;
}
