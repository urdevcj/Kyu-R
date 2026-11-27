import { io } from "socket.io-client";
import { auth } from "../config/firebase";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

let socket = null;

async function getToken() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  return user.getIdToken();
}

export async function connectSocket() {
  if (socket?.connected) return socket;

  const token = await getToken();

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnection: false,
  });

  return socket;
}

export function disconnectSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}

export function getSocket() {
  return socket;
}

export function isConnected() {
  return socket?.connected ?? false;
}

export function emit(event, data) {
  if (!socket?.connected) {
    console.warn(`Socket not connected. Dropped event: ${event}`);
    return;
  }
  socket.emit(event, data);
}

export function on(event, handler) {
  if (!socket) return;
  socket.on(event, handler);
}

export function off(event, handler) {
  if (!socket) return;
  socket.off(event, handler);
}

export function once(event, handler) {
  if (!socket) return;
  socket.once(event, handler);
}