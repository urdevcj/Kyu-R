import { auth } from "../config/firebase";
import { signOut } from "firebase/auth";
import { useAuthStore } from "../store";
import { getDeviceId } from "./deviceIdentity.service";

function getBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (!configured) throw new Error("Missing NEXT_PUBLIC_API_URL environment variable.");
  const normalized = configured.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : normalized + "/api";
}

function normalizeToken(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/^Bearer\s+/i, "").trim();
}

async function getAuthHeader(token) {
  const suppliedToken = normalizeToken(token);
  if (suppliedToken) return { Authorization: "Bearer " + suppliedToken };

  await auth.authStateReady();
  const user = auth.currentUser;
  if (user) {
    const idToken = normalizeToken(await user.getIdToken());
    if (idToken) return { Authorization: "Bearer " + idToken };
  }

  const storedToken = normalizeToken(useAuthStore.getState().token);
  if (storedToken) return { Authorization: "Bearer " + storedToken };
  throw new Error("You must be signed in to perform this action. Please sign in again.");
}

async function request(method, path, body, token) {
  const BASE_URL = getBaseUrl();
  const authHeader = await getAuthHeader(token);
  const options = {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Device-Id": getDeviceId(),
      ...authHeader,
    },
  };

  if (body !== undefined) options.body = JSON.stringify(body);
  let response;
  try {
    response = await fetch(BASE_URL + path, options);
  } catch (cause) {
    const error = new Error(
      "Kyu-R couldn't reach the server. Check your connection and try again. Your account sign-in has been kept."
    );
    error.code = "API_UNREACHABLE";
    error.cause = cause;
    throw error;
  }

  if (!response.ok) {
    let message = "Request failed: " + response.status;
    let code = null;
    try {
      const data = await response.json();
      message = data.message ?? message;
      code = data.code ?? null;
      if (code === "SESSION_REPLACED") {
        useAuthStore.getState().clear();
        await signOut(auth).catch(() => {});
      }
    } catch {}

    const error = new Error(message);
    error.status = response.status;
    error.code = code;
    throw error;
  }

  if (response.status === 204) return null;
  const responseText = await response.text();
  return responseText ? JSON.parse(responseText) : null;
}

const api = {
  get: (path, token) => request("GET", path, undefined, token),
  post: (path, body, token) => request("POST", path, body, token),
  put: (path, body, token) => request("PUT", path, body, token),
  patch: (path, body, token) => request("PATCH", path, body, token),
  delete: (path, token) => request("DELETE", path, undefined, token),
};

export default api;
