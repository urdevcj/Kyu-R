import api from "./api";

const DEVICE_ID_KEY = "kyu-r-device-id-v1";
const pendingClaims = new Map();
const POLL_INTERVAL_MS = 1000;
const MAX_WAIT_MS = 65_000;

export function getDeviceId() {
  if (typeof window === "undefined") return "";

  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;

    const generated = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : Array.from(window.crypto.getRandomValues(new Uint8Array(16)))
          .map((value) => value.toString(16).padStart(2, "0"))
          .join("");

    window.localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return "temporary-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  }
}

const wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration));

async function claimSession() {
  const deviceId = getDeviceId();
  if (!deviceId) throw new Error("This browser could not create a device session.");

  const result = await api.post("/auth/session/claim", { deviceId });
  if (result?.status === "granted") return result;
  if (result?.status !== "pending" || !result.requestId) {
    throw new Error("The active device session could not be confirmed.");
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < MAX_WAIT_MS) {
    await wait(POLL_INTERVAL_MS);
    const status = await api.get("/auth/session/requests/" + encodeURIComponent(result.requestId));

    if (status?.status === "approved") return { status: "granted" };
    if (status?.status === "denied") {
      const error = new Error("Sign-in was declined on the device currently using this account.");
      error.code = "SESSION_TAKEOVER_DENIED";
      throw error;
    }
    if (status?.status === "expired" || status?.status === "not_found") {
      const error = new Error("The sign-in request expired. Please try again.");
      error.code = "SESSION_REQUEST_EXPIRED";
      throw error;
    }
  }

  const error = new Error("The other device did not respond. This account remains active there.");
  error.code = "SESSION_REQUEST_TIMEOUT";
  throw error;
}

let pendingClaim = null;

export function ensureDeviceSession() {
  if (pendingClaim) return pendingClaim;
  const attempt = claimSession().finally(() => {
    if (pendingClaim === attempt) pendingClaim = null;
  });
  pendingClaim = attempt;
  return attempt;
}
