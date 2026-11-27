export function getStartTime() {
  return Date.now();
}

export function getTimeRemaining(startTime, durationMs) {
  const elapsed = Date.now() - startTime;
  return Math.max(0, durationMs - elapsed);
}

export function isExpired(startTime, durationMs) {
  return Date.now() >= startTime + durationMs;
}

export function calcSpeedRatio(startTime, durationMs) {
  const remaining = getTimeRemaining(startTime, durationMs);
  return remaining / durationMs;
}