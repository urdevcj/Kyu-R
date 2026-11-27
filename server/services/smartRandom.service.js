import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  SMART_RANDOM_MIN_QUESTIONS,
  DIFFICULTY_DISTRIBUTION,
} from '../utils/constants.js';

export async function buildSmartRandomPool(subjectIds, questionCount) {
  const targetCounts = Object.fromEntries(
    Object.entries(DIFFICULTY_DISTRIBUTION).map(([difficulty, ratio]) => [
      difficulty,
      Math.floor(questionCount * ratio),
    ])
  );

  const pools = await Promise.all(
    Object.entries(targetCounts).map(async ([difficulty, count]) => {
      const { data, error } = await supabase
        .from('questions')
        .select('id, difficulty')
        .in(
          'quiz_id',
          supabase
            .from('quizzes')
            .select('id')
            .eq('status', 'published')
            .in('subject_id', subjectIds)
        )
        .eq('difficulty', difficulty)
        .limit(count * 3);

      if (error) throw error;
      return data;
    })
  );

  const allQuestions = pools.flat();

  if (allQuestions.length < SMART_RANDOM_MIN_QUESTIONS) {
    throw new AppError(
      `Not enough questions available for the selected subjects. Minimum required: ${SMART_RANDOM_MIN_QUESTIONS}.`,
      422
    );
  }

  const balanced = Object.entries(targetCounts).flatMap(([difficulty, count]) => {
    const pool     = allQuestions.filter(q => q.difficulty === difficulty);
    const shuffled = pool.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  });

  // Fill any remaining slots from whatever difficulty has the most surplus.
  const remaining = questionCount - balanced.length;

  if (remaining > 0) {
    const usedIds  = new Set(balanced.map(q => q.id));
    const leftover = allQuestions
      .filter(q => !usedIds.has(q.id))
      .sort(() => Math.random() - 0.5)
      .slice(0, remaining);

    balanced.push(...leftover);
  }

  return balanced
    .sort(() => Math.random() - 0.5)
    .map(q => q.id);
}

export function distributeQuestionsPerPlayer(questionIds) {
  return [...questionIds].sort(() => Math.random() - 0.5);
}