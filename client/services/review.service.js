import api from './api';

export async function getReviewSession(sessionId) {
  const data = await api.get(`/review/${sessionId}`);
  return data?.review ?? data;
}
