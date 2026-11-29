const DEVICE_ID_KEY = "kyu-r-device-id-v1";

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
    throw new Error("Kyu-R needs browser storage enabled to keep this device session secure.");
  }
}
