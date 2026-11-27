import { DIFFICULTY, DIFFICULTY_POINTS, GAME_MODES } from "./constants";

export function getBasePoints(difficulty) {
  return DIFFICULTY_POINTS[difficulty] ?? DIFFICULTY_POINTS[DIFFICULTY.MEDIUM];
}

export function previewRushScore(difficulty, timeRemaining, timeLimit) {
  const base = getBasePoints(difficulty);
  const ratio = Math.max(0, Math.min(1, timeRemaining / timeLimit));
  return Math.floor(base * (0.7 + 0.3 * ratio));
}

export function previewNormalScore(difficulty, finishPosition, totalPlayers) {
  const base = getBasePoints(difficulty);

  if (totalPlayers <= 1) return base;

  const positionBonus =
    0.3 * ((totalPlayers - finishPosition) / (totalPlayers - 1));

  return Math.floor(base * (0.7 + positionBonus));
}

export function getScoreFloor(difficulty) {
  const base = getBasePoints(difficulty);
  return Math.floor(base * 0.7);
}

export function previewScore(mode, difficulty, options = {}) {
  if (mode === GAME_MODES.RUSH) {
    const { timeRemaining = 0, timeLimit = 30 } = options;
    return previewRushScore(difficulty, timeRemaining, timeLimit);
  }

  if (mode === GAME_MODES.NORMAL) {
    const { finishPosition = 1, totalPlayers = 1 } = options;
    return previewNormalScore(difficulty, finishPosition, totalPlayers);
  }

  return 0;
}