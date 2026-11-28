import api from "./api";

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

export async function quickJoin() {
  return api.post("/rooms/quick-join");
}

export async function getRoomState(roomId) {
  return api.get(`/rooms/${roomId}/state`);
}

export async function updateRoomSettings(roomId, data) {
  return api.patch(`/rooms/${roomId}/settings`, data);
}