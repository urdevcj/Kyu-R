import { io } from "socket.io-client";
import { auth, appCheck } from "../config/firebase";
import { getToken as getAppCheckToken } from "firebase/app-check";
import { signOut } from "firebase/auth";
import { useAuthStore } from "../store";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;
let socketUrlOverride = null;

function getSocketUrl() {
  try {
    const sharedEndpoint = typeof window !== 'undefined' ? window.localStorage.getItem('kyu-r:socket-endpoint:v1') : null;
    if (sharedEndpoint) return sharedEndpoint;
  } catch {}
  return socketUrlOverride || SOCKET_URL;
}
const CONNECT_TIMEOUT = 15000;
const TAB_COORDINATION_CHANNEL = "kyu-r:socket:";
const TAB_LOCK_NAME = "kyu-r:socket-owner:";
const TAB_LEADER_POLL_MS = 2500;
const SHARED_REQUEST_DEDUPE_MS = 1200;
const DEDUPED_SHARED_EVENTS = new Set(["room:join", "room:reconnect"]);

let socket = null;
let socketUserId = null;
let connectionPromise = null;
let connectionGeneration = 0;
let channel = null;
let channelUserId = null;
let isSocketLeader = false;
let leaderConnected = false;
let lastLeaderHeartbeatAt = 0;
let leadershipRelease = null;
let leadershipAttempt = null;
let leadershipPoll = null;
let leaderSocketFacade = null;
const eventHandlers = new Map();
const recentSharedRequests = new Map();
const DEVICE_ID_KEY = "kyu-r_device_id_v1";
let volatileDeviceId = null;

function createRandomDeviceId() {
  return typeof window.crypto?.randomUUID === "function"
    ? window.crypto.randomUUID()
    : Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getDeviceId() {
  if (typeof window === "undefined") throw new Error("Device identification is unavailable.");
  try {
    let deviceId = window.localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = createRandomDeviceId();
      window.localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  } catch {
    volatileDeviceId ??= createRandomDeviceId();
    return volatileDeviceId;
  }
}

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
    deviceId: getDeviceId(),
  };
}

function createSocketAuth(forceRefresh = false) {
  return (callback) => {
    getCredentials(forceRefresh)
      .then(({ token, appCheckToken, deviceId }) => callback({ token, appCheckToken, deviceId }))
      .catch((error) => {
        console.warn("[socket] Could not refresh connection credentials.", error?.message);
        callback({});
      });
  };
}

function dispatchLocal(event, args) {
  for (const handler of eventHandlers.get(event) ?? []) {
    try {
      handler(...args);
    } catch (error) {
      console.error("[socket] Event handler failed:", { event, message: error?.message ?? error });
    }
  }
}

function broadcast(message) {
  try {
    channel?.postMessage(message);
  } catch (error) {
    console.warn("[socket] Could not relay a cross-tab message:", error?.message ?? error);
  }
}

function isDuplicateSharedRequest(event, data) {
  if (!DEDUPED_SHARED_EVENTS.has(event)) return false;
  let serialized;
  try {
    serialized = JSON.stringify(data ?? null);
  } catch {
    return false;
  }
  const key = event + ":" + serialized;
  const now = Date.now();
  const expiresAt = recentSharedRequests.get(key) ?? 0;
  if (expiresAt > now) return true;
  recentSharedRequests.set(key, now + SHARED_REQUEST_DEDUPE_MS);
  if (recentSharedRequests.size > 100) {
    for (const [requestKey, expiry] of recentSharedRequests) {
      if (expiry <= now) recentSharedRequests.delete(requestKey);
    }
  }
  return false;
}

function setLeaderConnectionState(connected) {
  leaderConnected = connected;
  lastLeaderHeartbeatAt = Date.now();
  broadcast({ type: "leader-status", connected, at: lastLeaderHeartbeatAt });
}

function handleChannelMessage(message) {
  if (!message || typeof message !== "object") return;
  if (message.type === "server-event" && !isSocketLeader && typeof message.event === "string" && Array.isArray(message.args)) {
    dispatchLocal(message.event, message.args);
    return;
  }
  if (message.type === "leader-status" && !isSocketLeader) {
    leaderConnected = message.connected === true;
    lastLeaderHeartbeatAt = Date.now();
    return;
  }
  if (message.type === "emit-request" && isSocketLeader && socket?.connected && typeof message.event === "string") {
    if (!isDuplicateSharedRequest(message.event, message.data)) {
      socket.emit(message.event, message.data);
    }
    return;
  }
  if (message.type === "disconnect-request" && isSocketLeader) {
    disconnectSocket();
  }
}

function setupTabChannel(userId) {
  if (channel && channelUserId === userId) return true;
  channel?.close();
  channel = null;
  channelUserId = userId;
  leaderConnected = false;
  lastLeaderHeartbeatAt = 0;

  if (typeof BroadcastChannel === "undefined") return false;
  try {
    channel = new BroadcastChannel(TAB_COORDINATION_CHANNEL + userId);
    channel.addEventListener("message", (event) => handleChannelMessage(event.data));
    return true;
  } catch (error) {
    console.warn("[socket] Cross-tab messaging is unavailable:", error?.message ?? error);
    channel = null;
    return false;
  }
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
  let hasConnectedBefore = false;
  activeSocket.on("connect", () => {
    const connectionType = hasConnectedBefore ? "reconnect" : "initial";
    hasConnectedBefore = true;
    setLeaderConnectionState(true);
    broadcast({ type: "server-event", event: "connect", args: [] });
    console.info("[socket] Connected.", {
      connectionType,
      socketId: activeSocket.id,
      transport: activeSocket.io.engine?.transport?.name ?? "unknown",
      recovered: activeSocket.recovered,
      tabRole: "leader",
    });
  });
  activeSocket.on("disconnect", (reason, details) => {
    setLeaderConnectionState(false);
    broadcast({ type: "server-event", event: "disconnect", args: [reason, details] });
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
  activeSocket.io.on("reconnect_attempt", (attempt) => console.info("[socket] Reconnection attempt.", { attempt }));
  activeSocket.io.on("reconnect", (attempt) => console.info("[socket] Manager reconnected.", { attempt }));
  activeSocket.io.on("reconnect_error", (error) => console.warn("[socket] Reconnection error.", { message: error.message }));
  activeSocket.io.on("reconnect_failed", () => console.error("[socket] Reconnection attempts exhausted."));
}

function createLeaderSocket(credentials, generation) {
  if (socket && socketUserId === credentials.userId) return socket;
  if (socket) socket.disconnect();

  const activeSocket = io(getSocketUrl(), {
    auth: createSocketAuth(),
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

  activeSocket.onAny((event, ...args) => {
    broadcast({ type: "server-event", event, args });
  });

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
    if (error.message !== "Invalid or expired token." || socket !== activeSocket || forcedRefreshAttempted) return;
    forcedRefreshAttempted = true;
    try {
      const freshCredentials = await getCredentials(true);
      if (socket !== activeSocket || generation !== connectionGeneration || freshCredentials.userId !== socketUserId) return;
      activeSocket.auth = {
        token: freshCredentials.token,
        appCheckToken: freshCredentials.appCheckToken,
        deviceId: freshCredentials.deviceId,
      };
      console.info("[socket] Retrying authentication with a force-refreshed Firebase ID token.");
      activeSocket.connect();
    } catch (refreshError) {
      console.error("[socket] Firebase ID token refresh failed.", {
        message: refreshError?.message ?? "Unknown token refresh error.",
      });
    }
  });
  return activeSocket;
}

function startLeadershipAttempt(credentials, generation) {
  if (leadershipAttempt || !navigator.locks?.request) return;
  leadershipAttempt = navigator.locks.request(
    TAB_LOCK_NAME + credentials.userId,
    { mode: "exclusive", ifAvailable: true },
    async (lock) => {
      if (!lock || generation !== connectionGeneration) return;
      isSocketLeader = true;
      console.info("[socket] This tab owns the shared account connection.");
      const activeSocket = createLeaderSocket(credentials, generation);
      waitForConnection(activeSocket).catch((error) => {
        console.warn("[socket] Leader connection is not ready yet:", error.message);
      });
      await new Promise((resolve) => {
        leadershipRelease = resolve;
      });
      isSocketLeader = false;
      setLeaderConnectionState(false);
    }
  ).catch((error) => {
    console.warn("[socket] Could not acquire the cross-tab connection lock:", error?.message ?? error);
  }).finally(() => {
    leadershipAttempt = null;
    leadershipRelease = null;
  });
}

function startLeadershipPolling(credentials, generation) {
  if (leadershipPoll) clearInterval(leadershipPoll);
  leadershipPoll = setInterval(() => {
    if (isSocketLeader) {
      broadcast({ type: "leader-status", connected: socket?.connected === true, at: Date.now() });
      return;
    }
    if (Date.now() - lastLeaderHeartbeatAt > TAB_LEADER_POLL_MS * 3) {
      leaderConnected = false;
      startLeadershipAttempt(credentials, generation);
    }
  }, TAB_LEADER_POLL_MS);
}

function waitForSharedConnection(generation) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const check = () => {
      if (generation !== connectionGeneration) {
        reject(new Error("Socket connection was cancelled."));
        return;
      }
      if (leaderConnected) {
        resolve(leaderSocketFacade);
        return;
      }
      if (Date.now() - startedAt >= CONNECT_TIMEOUT) {
        reject(new Error("The shared real-time connection timed out. Please try again."));
        return;
      }
      setTimeout(check, 100);
    };
    check();
  });
}

export async function connectSocket() {
  if (!getSocketUrl()) throw new Error("Missing NEXT_PUBLIC_SOCKET_URL environment variable.");
  if (connectionPromise) return connectionPromise;

  const generation = connectionGeneration;
  const attempt = (async () => {
    const credentials = await getCredentials();
    if (generation !== connectionGeneration) throw new Error("Socket connection was cancelled.");

    const channelReady = setupTabChannel(credentials.userId);
    const lockManagerAvailable = typeof navigator !== "undefined" && typeof navigator.locks?.request === "function";
    if (!channelReady || !lockManagerAvailable) {
      channel?.close();
      channel = null;
      channelUserId = null;
      throw new Error("This browser cannot coordinate a shared Kyu-R connection across tabs. Update your browser to use real-time features.");
    }

    leaderSocketFacade = {
      get connected() { return leaderConnected; },
      get id() { return null; },
    };
    startLeadershipAttempt(credentials, generation);
    startLeadershipPolling(credentials, generation);

    if (isSocketLeader && socket) return waitForConnection(socket);
    return waitForSharedConnection(generation);
  })();

  connectionPromise = attempt;
  try {
    return await attempt;
  } finally {
    if (connectionPromise === attempt) connectionPromise = null;
  }
}

export function setSocketEndpoint(endpoint = null) {
  if (endpoint == null || endpoint === '') {
    try { window.localStorage.removeItem('kyu-r:socket-endpoint:v1'); } catch {}
    if (socketUrlOverride !== null) disconnectSocket();
    socketUrlOverride = null;
    return;
  }
  let parsed;
  try {
    parsed = new URL(endpoint);
  } catch {
    throw new Error('Enter a complete LAN server URL, including http:// or https://.');
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password
    || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error('The LAN server URL must be a plain HTTP(S) origin without credentials or a path.');
  }
  if (typeof window !== 'undefined' && window.location.protocol === 'https:' && parsed.protocol !== 'https:') {
    throw new Error('Secure Kyu-R pages require an HTTPS/WSS LAN server endpoint. Plain HTTP LAN connections are blocked by browsers.');
  }
  const normalized = parsed.origin;
  try { window.localStorage.setItem('kyu-r:socket-endpoint:v1', normalized); } catch {}
  if (socketUrlOverride !== normalized) {
    disconnectSocket();
    socketUrlOverride = normalized;
  }
}

export function disconnectSocket() {
  connectionGeneration += 1;
  connectionPromise = null;
  if (leadershipPoll) clearInterval(leadershipPoll);
  leadershipPoll = null;

  if (!isSocketLeader && channel) {
    broadcast({ type: "disconnect-request" });
  }
  if (socket) {
    socket.disconnect();
    socket = null;
    socketUserId = null;
  }
  setLeaderConnectionState(false);
  if (leadershipRelease) leadershipRelease();
  isSocketLeader = false;
}

export function getSocket() {
  return isSocketLeader ? socket : leaderSocketFacade;
}

export function isConnected() {
  return isSocketLeader ? (socket?.connected ?? false) : leaderConnected;
}

export function emit(event, data) {
  if (isSocketLeader) {
    if (!socket?.connected) {
      console.warn("Socket not connected. Event not sent: " + event);
      return false;
    }
    if (isDuplicateSharedRequest(event, data)) return true;
    socket.emit(event, data);
    return true;
  }
  if (!leaderConnected || !channel) {
    console.warn("Shared socket not connected. Event not sent: " + event);
    return false;
  }
  broadcast({ type: "emit-request", event, data });
  return true;
}

export function on(event, handler) {
  if (typeof handler !== "function") return;
  if (!eventHandlers.has(event)) eventHandlers.set(event, new Set());
  const handlers = eventHandlers.get(event);
  if (handlers.has(handler)) return;
  handlers.add(handler);
  if (isSocketLeader) socket?.on(event, handler);
}

export function off(event, handler) {
  const handlers = eventHandlers.get(event);
  if (!handlers?.has(handler)) return;
  handlers.delete(handler);
  if (handlers.size === 0) eventHandlers.delete(event);
  if (isSocketLeader) socket?.off(event, handler);
}

export function once(event, handler) {
  const wrapped = (...args) => {
    off(event, wrapped);
    handler(...args);
  };
  on(event, wrapped);
  return () => off(event, wrapped);
}
