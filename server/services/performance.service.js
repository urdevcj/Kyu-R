import * as performanceRepository from '../repositories/performance.repository.js';
import { AppError }               from '../middleware/errorHandler.js';

export async function getPerformanceByUser(userId) {
  const records = await performanceRepository.findPerformanceByUserId(userId);

  if (!records || records.length === 0) {
    return {
      totalAnswered:  0,
      totalCorrect:   0,
      totalIncorrect: 0,
      accuracy:       0,
      bySubject:      [],
    };
  }

  const totalAnswered  = records.reduce((sum, r) => sum + r.total_answered,  0);
  const totalCorrect   = records.reduce((sum, r) => sum + r.total_correct,   0);
  const totalIncorrect = records.reduce((sum, r) => sum + r.total_incorrect, 0);

  const bySubject = records.map(r => ({
    subjectId:      r.subject_id,
    subjectName:    r.subjects?.name ?? null,
    totalAnswered:  r.total_answered,
    totalCorrect:   r.total_correct,
    totalIncorrect: r.total_incorrect,
    accuracy:       r.total_answered > 0
      ? Math.round((r.total_correct / r.total_answered) * 100)
      : 0,
    lastPlayedAt:   r.last_played_at,
  }));

  return {
    totalAnswered,
    totalCorrect,
    totalIncorrect,
    accuracy: totalAnswered > 0
      ? Math.round((totalCorrect / totalAnswered) * 100)
      : 0,
    bySubject,
  };
}

export async function getAllPerformanceRecords() {
  const records = await performanceRepository.findAllPerformanceRecords();

  return records.map(r => ({
    userId:         r.user_id,
    username:       r.users?.username    ?? null,
    displayName:    r.users?.display_name ?? null,
    subjectId:      r.subject_id,
    subjectName:    r.subjects?.name ?? null,
    totalAnswered:  r.total_answered,
    totalCorrect:   r.total_correct,
    totalIncorrect: r.total_incorrect,
    accuracy:       r.total_answered > 0
      ? Math.round((r.total_correct / r.total_answered) * 100)
      : 0,
    lastPlayedAt:   r.last_played_at,
  }));
}

export async function getWeakSubjects(userId) {
  const records = await performanceRepository.findPerformanceByUserId(userId);

  if (!records || records.length === 0) {
    return [];
  }

  return records
    .filter(r => r.total_answered >= 5)
    .map(r => ({
      subjectId:   r.subject_id,
      subjectName: r.subjects?.name ?? null,
      accuracy:    r.total_answered > 0
        ? Math.round((r.total_correct / r.total_answered) * 100)
        : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);
}