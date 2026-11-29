const DEVICE_ID_KEY = "kyu-r-device-id-v1";
let fallbackDeviceId = null;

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
    if (!fallbackDeviceId) {
      fallbackDeviceId = "temporary-" + Date.now() + "-" + Math.random().toString(36).slice(2);
    }
    return fallbackDeviceId;
  }
}
