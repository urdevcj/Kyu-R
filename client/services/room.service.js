import api from "./api";
import { emit } from "./socket.service";
import { SocketEvents } from "./socketEvents";

export async function createRoom(data) {
  return api.post("/rooms", data);
}

export async function getRoomByCode(code) {
  return api.get(`/rooms/code/${code}`);
}

export async function getRoomById(roomId) {
  return api.get(`/rooms/${roomId}`);
}

export async function closeRoom(roomId) {
  return api.post(`/rooms/${roomId}/close`);
}

export async function quickJoin(filters = {}) {
  return api.post("/rooms/quick-join", filters);
}

export async function findAvailableRoom(filters = {}) {
  return quickJoin(filters);
}

export function startGame(roomId) {
  if (!roomId) throw new Error("A room ID is required to start the game.");
  emit(SocketEvents.GAME_START, { roomId });
}

export function kickPlayer(roomId, playerId) {
  if (!roomId || !playerId) {
    throw new Error("A room ID and player ID are required.");
  }
  emit(SocketEvents.KICK_PLAYER, { roomId, playerId });
}

export async function getRoomState(roomId) {
  return api.get(`/rooms/${roomId}/state`);
}

export async function updateRoomSettings(roomId, data) {
  return api.patch(`/rooms/${roomId}/settings`, data);
}