import { auth } from "../config/firebase";

const configuredBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const BASE_URL = configuredBaseUrl
  ? configuredBaseUrl.endsWith("/api")
    ? configuredBaseUrl
    : `${configuredBaseUrl}/api`
  : "";

async function getAuthHeader() {
  const user = auth.currentUser;
  if (!user) return {};

  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function request(method, path, body) {
  if (!BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const authHeader = await getAuthHeader();
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...authHeader,
    },
  };

  if (body !== undefined) options.body = JSON.stringify(body);

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${BASE_URL}${normalizedPath}`, options);

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const data = await response.json();
      message = data.message ?? message;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  put: (path, body) => request("PUT", path, body),
  patch: (path, body) => request("PATCH", path, body),
  delete: (path) => request("DELETE", path),
};

export default api;
