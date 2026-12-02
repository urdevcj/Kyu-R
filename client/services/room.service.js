import api from './api';
import { emit } from './socket.service';
import { SocketEvents } from './socketEvents';

export async function createRoom(data) {
  return api.post('/rooms', data);
}

// The server identifies rooms by their 6-digit numeric code, not an internal ID.
// All room lookups use the code directly — there is no /code/ prefix sub-path.
export async function getRoomByCode(code) {
  return api.get(`/rooms/${code}`);
}

export async function getRoomState(roomCode) {
  return api.get(`/rooms/${roomCode}`);
}

// Quick join is a GET — the server performs matchmaking and returns a room.
// Filters are passed as query params, not a request body.
export async function quickJoin(filters = {}) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== null && value !== undefined && value !== "")
  );
  const query = new URLSearchParams(cleanFilters).toString();
  const response = await api.get(`/rooms/quick-join${query ? `?${query}` : ''}`);
  return response?.room ?? null;
}

export async function listPublicRooms(filters = {}) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== null && value !== undefined && value !== "")
  );
  const query = new URLSearchParams(cleanFilters).toString();
  const response = await api.get(`/rooms/public${query ? `?${query}` : ''}`);
  return response?.rooms ?? [];
}

export async function findAvailableRoom(filters = {}) {
  return quickJoin(filters);
}

export async function closeRoom(roomCode) {
  return api.delete(`/rooms/${roomCode}`);
}

export function startGame(roomId) {
  if (!roomId) throw new Error('A room ID is required to start the game.');
  return emit(SocketEvents.GAME_START, { roomId });
}

export function kickPlayer(roomId, playerId) {
  if (!roomId || !playerId) {
    throw new Error('A room ID and player ID are required.');
  }
  emit(SocketEvents.KICK_PLAYER, { roomId, userId: playerId });
}