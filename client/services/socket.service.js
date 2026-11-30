import { io } from "socket.io-client";
import { auth } from "../config/firebase";
import { signOut } from "firebase/auth";
import { useAuthStore } from "../store";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

let socket = null;
let socketUserId = null;
let connectionPromise = null;
let connectionGeneration = 0;

async function getCredentials() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  return {
    token: await user.getIdToken(),
    userId: user.uid,
  };
}

export async function connectSocket() {
  if (!SOCKET_URL) throw new Error("Missing NEXT_PUBLIC_SOCKET_URL environment variable.");
  const credentials = await getCredentials();

  if (socket && socketUserId === credentials.userId) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
    socket = null;
    socketUserId = null;
    connectionGeneration += 1;
    connectionPromise = null;
  }

  if (connectionPromise) return connectionPromise;

  const generation = connectionGeneration;
  const attempt = (async () => {
    if (generation !== connectionGeneration) return null;
    const activeSocket = io(SOCKET_URL, {
      auth: { token: credentials.token },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket = activeSocket;
    socketUserId = credentials.userId;

    activeSocket.on("account:terminated", async (payload = {}) => {
      try { await signOut(auth); } catch {}
      useAuthStore.getState().clear();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("kyu-r:account-terminated", {
          detail: { message: payload.message ?? "Your account is no longer available. Please sign in again." },
        }));
      }
      disconnectSocket();
    });

    activeSocket.on("connect_error", async (err) => {
      if (err.message !== "Invalid or expired token." || socket !== activeSocket) return;
      try {
        const freshCredentials = await getCredentials();
        if (
          socket !== activeSocket ||
          generation !== connectionGeneration ||
          freshCredentials.userId !== socketUserId
        ) return;
        activeSocket.auth = { token: freshCredentials.token };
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
  socketUserId = null;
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
