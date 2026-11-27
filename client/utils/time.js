import { PST_OFFSET_MS } from "./constants";

export function nowPST() {
  return new Date(Date.now() + PST_OFFSET_MS);
}

export function toPST(date) {
  const d = date instanceof Date ? date : new Date(date);
  return new Date(d.getTime() + PST_OFFSET_MS);
}

export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTimeAgo(date) {
  const d = date instanceof Date ? date : new Date(date);
  const diff = Date.now() - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return formatDate(d);
}

export function calcTimeRemaining(startTime, duration) {
  const remaining = startTime + duration * 1000 - Date.now();
  return Math.max(0, Math.floor(remaining / 1000));
}

export function calcTimeRemainingMs(startTime, duration) {
  return Math.max(0, startTime + duration * 1000 - Date.now());
}

export function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m > 0) return `${m}:${String(s).padStart(2, "0")}`;
  return String(seconds);
}

export function formatDuration(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}