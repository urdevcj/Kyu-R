import api from './api';

// The server exposes a single review endpoint that returns the full
// incorrect-answer payload for a session in one response.
export async function getReviewSession(sessionId) {
  return api.get(`/review/${sessionId}`);
}