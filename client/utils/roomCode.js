import { ROOM_CODE_LENGTH } from "./constants";

export function formatRoomCode(code) {
  if (!code) return "";
  return String(code).toUpperCase().trim();
}

export function normalizeRoomCode(code) {
  if (!code) return "";
  return String(code).toUpperCase().replace(/\s/g, "").trim();
}

export function isValidRoomCodeFormat(code) {
  if (!code) return false;
  const normalized = normalizeRoomCode(code);
  return (
    normalized.length === ROOM_CODE_LENGTH &&
    /^[A-Z0-9]+$/.test(normalized)
  );
}