import * as performanceRepository from '../repositories/performance.repository.js';

const DIFFICULTY_ORDER = ['Easy', 'Medium', 'Hard', 'Expert'];

export async function reorderQuestionsAdaptively(questionIds, userId, subjectIds) {
  const records = await Promise.all(
    subjectIds.map(id => performanceRepository.findPerformanceByUserAndSubject(userId, id))
  );

  const accuracies = records
    .filter(Boolean)
    .map(r => (r.total_answered > 0 ? r.total_correct / r.total_answered : null))
    .filter(a => a !== null);

  const averageAccuracy = accuracies.length > 0
    ? accuracies.reduce((sum, a) => sum + a, 0) / accuracies.length
    : null;

  const targetDifficulty = resolveTargetDifficulty(averageAccuracy);

  return sortByTargetDifficulty(questionIds, targetDifficulty);
}

function resolveTargetDifficulty(accuracy) {
  if (accuracy === null)  return 'Easy';
  if (accuracy >= 0.85)   return 'Expert';
  if (accuracy >= 0.65)   return 'Hard';
  if (accuracy >= 0.45)   return 'Medium';
  return 'Easy';
}

function sortByTargetDifficulty(questionIds, targetDifficulty) {
  const targetIndex = DIFFICULTY_ORDER.indexOf(targetDifficulty);

  return [...questionIds].sort((a, b) => {
    const indexA = DIFFICULTY_ORDER.indexOf(a.difficulty ?? 'Easy');
    const indexB = DIFFICULTY_ORDER.indexOf(b.difficulty ?? 'Easy');
    return Math.abs(indexA - targetIndex) - Math.abs(indexB - targetIndex);
  });
}