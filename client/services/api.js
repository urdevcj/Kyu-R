
import { auth } from "../config/firebase";

const configuredBaseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!configuredBaseUrl) {
  throw new Error("Missing NEXT_PUBLIC_API_URL environment variable.");
}

const normalizedBaseUrl = configuredBaseUrl.replace(/\/+$/, "");
const BASE_URL = normalizedBaseUrl.endsWith("/api")
  ? normalizedBaseUrl
  : `${normalizedBaseUrl}/api`;

async function getAuthHeader(token) {
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }

  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) return {};

  const idToken = await user.getIdToken();

  return { Authorization: `Bearer ${idToken}` };
}

async function request(method, path, body, token) {
  const authHeader = await getAuthHeader(token);

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...authHeader,
    },
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, options);

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;

    try {
      const data = await response.json();
      message = data.message ?? message;
    } catch {}

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const api = {
  get: (path, token) => request("GET", path, undefined, token),
  post: (path, body, token) => request("POST", path, body, token),
  put: (path, body, token) => request("PUT", path, body, token),
  patch: (path, body, token) => request("PATCH", path, body, token),
  delete: (path, token) => request("DELETE", path, undefined, token),
};

export default api;
