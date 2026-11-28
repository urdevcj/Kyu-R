import api from './api';

// Session results use /results/session/:sessionId, not /results/:sessionId.
export async function getSessionResult(sessionId) {
  return api.get(`/results/session/${sessionId}`);
}

export async function getMyResults(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/results/me${query ? `?${query}` : ''}`);
}

export async function getResultsByRoom(roomCode) {
  const data = await api.get(`/results/room/${encodeURIComponent(roomCode)}`);
  return data?.result ?? data;
}
