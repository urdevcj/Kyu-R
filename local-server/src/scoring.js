const BASE_POINTS = Object.freeze({ Easy: 500, Medium: 1000, Hard: 1500, Expert: 2000 });

function getBasePoints(difficulty) {
  const points = BASE_POINTS[difficulty];
  if (!points) throw new Error('Unsupported question difficulty.');
  return points;
}

export function calculateRushScore(difficulty, timeRemaining, timeLimit) {
  if (!Number.isFinite(timeLimit) || timeLimit <= 0) throw new Error('Invalid question time limit.');
  const remainingRatio = Math.max(0, Math.min(1, timeRemaining / timeLimit));
  return Math.floor(getBasePoints(difficulty) * (0.7 + 0.3 * remainingRatio));
}

export function calculateNormalScore(difficulty, finishPosition, totalPlayers) {
  if (!Number.isInteger(totalPlayers) || totalPlayers < 1
    || !Number.isInteger(finishPosition) || finishPosition < 1 || finishPosition > totalPlayers) {
    throw new Error('Invalid finish position.');
  }
  const base = getBasePoints(difficulty);
  if (totalPlayers === 1) return base;
  const positionBonus = (totalPlayers - finishPosition) / (totalPlayers - 1);
  return Math.floor(base * (0.7 + 0.3 * positionBonus));
}
