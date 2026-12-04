import api from './api';
import { auth } from '../config/firebase';
import { connectSocket, disconnectSocket, emit, on, off, setSocketEndpoint } from './socket.service';

function waitForResponse(event, send, timeoutMs = 15_000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      off(event, handleResponse);
      callback(value);
    };
    const handleResponse = (payload) => {
      if (payload?.ok) finish(resolve, payload);
      else finish(reject, new Error(payload?.error || 'The LAN server rejected the request.'));
    };
    const timeout = setTimeout(() => finish(reject, new Error('The LAN server did not respond in time.')), timeoutMs);
    on(event, handleResponse);
    if (!send()) finish(reject, new Error('The LAN connection is not ready.'));
  });
}

export async function connectLanServer(serverUrl) {
  setSocketEndpoint(serverUrl);
  await connectSocket();
  return true;
}

export async function createLanRoom({ serverUrl, quizId, mode = 'rush', playerLimit = 10 }) {
  await connectLanServer(serverUrl);
  const grant = await api.post('/lan/quiz-packages', { quizId, mode, playerLimit });
  const response = await waitForResponse('room:created', () => emit('room:create', {
    quizPackage: grant.quizPackage,
    options: { mode: grant.mode, playerLimit: grant.playerLimit },
  }));
  return { ...response.room, grantId: grant.grantId };
}

export async function joinLanRoom({ serverUrl, roomCode, grantId }) {
  await connectLanServer(serverUrl);
  const { joinTicket } = await api.post('/lan/join-tickets', { roomCode, grantId });
  const response = await waitForResponse('room:joined', () => emit('room:join', { code: roomCode, joinTicket }));
  return { ...response.room, grantId };
}

export function startLanGame(roomCode) {
  if (!roomCode) throw new Error('A room code is required.');
  return emit('room:start', { code: roomCode });
}

export function submitLanAnswer(roomCode, questionId, choiceId) {
  if (!roomCode || !questionId || !choiceId) throw new Error('A room, question, and choice are required.');
  return emit('answer:submit', { code: roomCode, questionId, choiceId });
}

export function leaveLanRoom(roomCode) {
  if (!roomCode) return false;
  return emit('room:leave', { code: roomCode });
}

export function subscribeLanEvent(event, handler) {
  on(event, handler);
  return () => off(event, handler);
}

export function disconnectLanServer() {
  disconnectSocket();
  setSocketEndpoint(null);
}

export async function refreshLanServerAuth() {
  await auth.authStateReady();
  if (!auth.currentUser) return false;
  const token = await auth.currentUser.getIdToken(true);
  return emit('auth:refresh', { token });
}

export async function getLanResults(roomCode) {
  const data = await api.get(`/lan/results/${encodeURIComponent(roomCode)}`);
  return data?.result ?? data;
}
