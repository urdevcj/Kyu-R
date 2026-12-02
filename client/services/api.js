import { auth, appCheck } from "../config/firebase";
import { getToken as getAppCheckToken } from "firebase/app-check";
import { useAuthStore } from "../store";
import { beginApiRequest } from "./apiRequestTracker";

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

async function request(method, path, body, token, publicRequest = false) {
  const finishTracking = beginApiRequest();
  try {
    const BASE_URL = getBaseUrl();
    const authHeader = publicRequest ? {} : await getAuthHeader(token);
    let appCheckHeader = {};
    if (appCheck) {
      try {
        const appCheckResult = await getAppCheckToken(appCheck);
        if (appCheckResult?.token) appCheckHeader = { "X-Firebase-AppCheck": appCheckResult.token };
      } catch (error) {
        console.warn("[security] Could not obtain a Firebase App Check token.", error?.message);
      }
    }
    const options = {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...authHeader,
        ...appCheckHeader,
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
      } catch {}

      const error = new Error(message);
      error.status = response.status;
      error.code = code;
      throw error;
    }

    if (response.status === 204) return null;
    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : null;
  } finally {
    finishTracking();
  }
}

const api = {
  get: (path, token) => request("GET", path, undefined, token),
  getPublic: (path) => request("GET", path, undefined, undefined, true),
  post: (path, body, token) => request("POST", path, body, token),
  put: (path, body, token) => request("PUT", path, body, token),
  patch: (path, body, token) => request("PATCH", path, body, token),
  delete: (path, token) => request("DELETE", path, undefined, token),
  deleteWithBody: (path, body, token) => request("DELETE", path, body, token),
};

export default api;
