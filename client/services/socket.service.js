import { io } from "socket.io-client";
import { auth, appCheck } from "../config/firebase";
import { getToken as getAppCheckToken } from "firebase/app-check";
import { signOut } from "firebase/auth";
import { useAuthStore } from "../store";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;
const CONNECT_TIMEOUT = 15000;

let socket = null;
let socketUserId = null;
let connectionPromise = null;
let connectionGeneration = 0;
const eventHandlers = new Map();

async function getCredentials(forceRefresh = false) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  let appCheckToken = null;
  if (appCheck) {
    try {
      appCheckToken = (await getAppCheckToken(appCheck)).token ?? null;
    } catch (error) {
      console.warn("[security] Could not obtain a Firebase App Check token for Socket.IO.", error?.message);
    }
  }
  return {
    token: await user.getIdToken(forceRefresh),
    appCheckToken,
    userId: user.uid,
  };
}

function createSocketAuth(forceRefresh = false) {
  return (callback) => {
    getCredentials(forceRefresh)
      .then(({ token, appCheckToken }) => callback({ token, appCheckToken }))
      .catch((error) => {
        console.warn("[socket] Could not refresh connection credentials.", error?.message);
        callback({});
      });
  };
}

function waitForConnection(activeSocket) {
  if (activeSocket.connected) return Promise.resolve(activeSocket);

  return new Promise((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      clearTimeout(timeout);
      activeSocket.off("connect", handleConnect);
    };
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };
    const handleConnect = () => finish(resolve, activeSocket);
    const timeout = setTimeout(() => {
      finish(reject, new Error("Socket connection timed out. Please try again."));
    }, CONNECT_TIMEOUT);

    activeSocket.once("connect", handleConnect);
    if (activeSocket.connected) handleConnect();
  });
}

function attachRegisteredHandlers(activeSocket) {
  for (const [event, handlers] of eventHandlers) {
    for (const handler of handlers) activeSocket.on(event, handler);
  }
}

function attachConnectionDiagnostics(activeSocket) {
  activeSocket.on("connect", () => {
    console.info("[socket] Connected.", {
      transport: activeSocket.io.engine?.transport?.name ?? "unknown",
      recovered: activeSocket.recovered,
    });
  });

  activeSocket.on("disconnect", (reason, details) => {
    console.warn("[socket] Disconnected.", {
      reason,
      message: details?.message,
      description: details?.description,
      willReconnect: activeSocket.active,
    });
  });

  activeSocket.on("connect_error", (error) => {
    console.warn("[socket] Connection error.", {
      message: error.message,
      code: error.data?.code,
      active: activeSocket.active,
    });
  });

  activeSocket.io.on("reconnect_attempt", (attempt) => {
    console.info("[socket] Reconnection attempt.", { attempt });
  });

  activeSocket.io.on("reconnect", (attempt) => {
    console.info("[socket] Reconnected.", { attempt });
  });

  activeSocket.io.on("reconnect_error", (error) => {
    console.warn("[socket] Reconnection error.", { message: error.message });
  });

  activeSocket.io.on("reconnect_failed", () => {
    console.error("[socket] Reconnection attempts exhausted.");
  });
}

export async function connectSocket() {
  if (!SOCKET_URL) throw new Error("Missing NEXT_PUBLIC_SOCKET_URL environment variable.");
  if (connectionPromise) return connectionPromise;

  const generation = connectionGeneration;
  const attempt = (async () => {
    const credentials = await getCredentials();
    if (generation !== connectionGeneration) {
      throw new Error("Socket connection was cancelled.");
    }

    if (socket && socketUserId !== credentials.userId) {
      socket.disconnect();
      socket = null;
      socketUserId = null;
    }

    if (!socket) {
      const activeSocket = io(SOCKET_URL, {
        auth: createSocketAuth(),
        // Keep Socket.IO's polling-first transport fallback before upgrading to WebSocket.
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 10000,
        randomizationFactor: 0.5,
      });

      socket = activeSocket;
      socketUserId = credentials.userId;
      attachRegisteredHandlers(activeSocket);
      attachConnectionDiagnostics(activeSocket);

      let forcedRefreshAttempted = false;

      activeSocket.on("connect", () => {
        activeSocket.auth = createSocketAuth();
        forcedRefreshAttempted = false;
      });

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

      activeSocket.on("connect_error", async (error) => {
        if (
          error.message !== "Invalid or expired token." ||
          socket !== activeSocket ||
          forcedRefreshAttempted
        ) return;

        forcedRefreshAttempted = true;
        try {
          const freshCredentials = await getCredentials(true);
          if (
            socket !== activeSocket ||
            generation !== connectionGeneration ||
            freshCredentials.userId !== socketUserId
          ) return;

          activeSocket.auth = { token: freshCredentials.token, appCheckToken: freshCredentials.appCheckToken };
          console.info("[socket] Retrying authentication with a force-refreshed Firebase ID token.");
          activeSocket.connect();
        } catch (refreshError) {
          console.error("[socket] Firebase ID token refresh failed.", {
            message: refreshError?.message ?? "Unknown token refresh error.",
          });
        }
      });
    }

    if (generation !== connectionGeneration || socketUserId !== credentials.userId) {
      throw new Error("Socket connection was cancelled.");
    }
    return waitForConnection(socket);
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
    console.warn("Socket not connected. Event not sent: " + event);
    return false;
  }
  socket.emit(event, data);
  return true;
}

export function on(event, handler) {
  if (!eventHandlers.has(event)) eventHandlers.set(event, new Set());
  eventHandlers.get(event).add(handler);
  socket?.on(event, handler);
}

export function off(event, handler) {
  eventHandlers.get(event)?.delete(handler);
  if (eventHandlers.get(event)?.size === 0) eventHandlers.delete(event);
  socket?.off(event, handler);
}

export function once(event, handler) {
  const wrapped = (...args) => {
    off(event, wrapped);
    handler(...args);
  };
  on(event, wrapped);
  return () => off(event, wrapped);
}
