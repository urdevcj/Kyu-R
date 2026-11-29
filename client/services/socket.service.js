import { io } from "socket.io-client";
import { auth } from "../config/firebase";
import { getDeviceId } from "./deviceIdentity.service";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

if (!SOCKET_URL) {
  throw new Error("Missing NEXT_PUBLIC_SOCKET_URL environment variable.");
}

let socket = null;
let connectionPromise = null;
let connectionGeneration = 0;

async function getCredentials() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  return {
    token: await user.getIdToken(),
    deviceId: getDeviceId(),
  };
}

export async function connectSocket() {
  if (socket?.connected) return socket;
  if (connectionPromise) return connectionPromise;

  const generation = connectionGeneration;
  const attempt = (async () => {
    const credentials = await getCredentials();
    if (generation !== connectionGeneration) return null;
    if (socket?.connected) return socket;

    const activeSocket = io(SOCKET_URL, {
      auth: credentials,
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket = activeSocket;
    activeSocket.on("connect_error", async (err) => {
      if (err.message !== "Invalid or expired token." || socket !== activeSocket) return;
      try {
        const freshCredentials = await getCredentials();
        if (socket !== activeSocket || generation !== connectionGeneration) return;
        activeSocket.auth = freshCredentials;
        activeSocket.connect();
      } catch {
        if (socket === activeSocket) activeSocket.disconnect();
      }
    });

    return activeSocket;
  })();

  connectionPromise = attempt;
  try {
    return await attempt;
  } finally {
    if (connectionPromise === attempt) connectionPromise = null;
  }
}

export function disconnectSocket() {
  connectionGeneration += 1;
  connectionPromise = null;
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
    console.warn("Socket not connected. Dropped event: " + event);
    return false;
  }
  socket.emit(event, data);
  return true;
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
