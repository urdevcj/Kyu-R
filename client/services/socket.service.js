import { io } from "socket.io-client";
import { auth } from "../config/firebase";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

if (!SOCKET_URL) {
  throw new Error("Missing NEXT_PUBLIC_SOCKET_URL environment variable.");
}

let socket = null;

async function getToken() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  return user.getIdToken();
}

export async function connectSocket() {
  if (socket?.connected) return socket;

  if (socket) {
    socket.disconnect();
    socket = null;
  }

  const token = await getToken();

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socket.on("connect_error", async (err) => {
    if (err.message === "Invalid or expired token." && socket) {
      try {
        const freshToken = await getToken();
        socket.auth = { token: freshToken };
        socket.connect();
      } catch {
        socket.disconnect();
      }
    }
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