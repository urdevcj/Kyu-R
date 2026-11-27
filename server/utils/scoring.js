import { BASE_POINTS } from './constants.js';

export function calcRushScore(difficulty, timeRemaining, timeLimit) {
  const base      = BASE_POINTS[difficulty];
  const speedRatio = timeRemaining / timeLimit;
  return Math.floor(base * (0.7 + 0.3 * speedRatio));
}

export function calcNormalScore(difficulty, finishPosition, totalPlayers) {
  const base = BASE_POINTS[difficulty];

  if (totalPlayers === 1) {
    return base;
  }

  const positionBonus = (totalPlayers - finishPosition) / (totalPlayers - 1);
  return Math.floor(base * (0.7 + 0.3 * positionBonus));
}