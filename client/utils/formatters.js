
import { DIFFICULTY_LABELS, QUIZ_STATUS, GAME_MODES } from "./constants";

export function formatScore(score) {
  if (score == null) return "0";
  return Number(score).toLocaleString("en-PH");
}

export function formatAccuracy(correct, total) {
  if (!total) return "0%";
  return `${Math.round((correct / total) * 100)}%`;
}

export function formatAccuracyValue(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}

export function formatRank(position) {
  if (position == null) return "—";

  const suffixes = ["th", "st", "nd", "rd"];
  const mod100 = position % 100;
  const mod10 = position % 10;

  const suffix =
    mod100 >= 11 && mod100 <= 13
      ? "th"
      : suffixes[mod10] ?? "th";

  return `${position}${suffix}`;
}

export function formatPlayerCount(count, max) {
  if (max != null) return `${count}/${max}`;
  return String(count);
}

export function formatQuestionCount(count) {
  return count === 1 ? "1 question" : `${count} questions`;
}

export function formatDifficultyLabel(difficulty) {
  return DIFFICULTY_LABELS[difficulty] ?? difficulty ?? "Unknown";
}

export function formatQuizStatus(status) {
  const labels = {
    [QUIZ_STATUS.DRAFT]: "Draft",
    [QUIZ_STATUS.PUBLISHED]: "Published",
    [QUIZ_STATUS.UNPUBLISHED]: "Unpublished",
  };

  return labels[status] ?? status ?? "Unknown";
}

export function formatGameMode(mode) {
  const labels = {
    [GAME_MODES.RUSH]: "Rush",
    [GAME_MODES.NORMAL]: "Normal",
  };

  return labels[mode] ?? mode ?? "Unknown";
}

export function formatSubjectName(subject) {
  if (!subject) return "Unknown Subject";
  return subject;
}

export function truncate(str, maxLength) {
  if (!str) return "";
  if (str.length <= maxLength) return str;

  return `${str.slice(0, maxLength).trimEnd()}…`;
}

export function formatInitials(name) {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function formatCount(count) {
  if (count == null || !Number.isFinite(Number(count))) return "0";

  return Number(count).toLocaleString("en-PH");
}

export function formatRelativeTime(date) {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (!Number.isFinite(timestamp)) return "Unknown";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 0 || seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);

  if (months < 12) return `${months}mo ago`;

  const years = Math.floor(days / 365);

  return `${years}y ago`;
}


export function formatCount(count) {
  const value = Number(count);
  if (count == null || !Number.isFinite(value)) return "0";
  return value.toLocaleString("en-PH");
}

export function formatRelativeTime(date) {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();
  if (!Number.isFinite(timestamp)) return "Unknown";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";

  const units = [
    ["y", 365 * 24 * 60 * 60],
    ["mo", 30 * 24 * 60 * 60],
    ["d", 24 * 60 * 60],
    ["h", 60 * 60],
    ["m", 60],
  ];

  for (const [label, unitSeconds] of units) {
    const amount = Math.floor(seconds / unitSeconds);
    if (amount >= 1) return `${amount}${label} ago`;
  }

  return "Just now";
}

export function formatDateTime(date, options = {}) {
  if (!date) return "Unknown";

  const timestamp = new Date(date);
  if (!Number.isFinite(timestamp.getTime())) return "Unknown";

  return timestamp.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    ...options,
  });
}
