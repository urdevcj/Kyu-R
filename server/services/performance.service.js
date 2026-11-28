import * as performanceRepository from '../repositories/performance.repository.js';
import supabase                   from '../config/supabase.js';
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

  const bySubject = records.map((r) => ({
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

  return records.map((r) => ({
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

  if (!records || records.length === 0) return [];

  return records
    .filter((r) => r.total_answered >= 5)
    .map((r) => ({
      subjectId:   r.subject_id,
      subjectName: r.subjects?.name ?? null,
      accuracy:    r.total_answered > 0
        ? Math.round((r.total_correct / r.total_answered) * 100)
        : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);
}

// Returns per-week accuracy over the last N weeks derived from result
// records stored in Supabase. Falls back to an empty array gracefully
// so the trend chart never crashes.
export async function getImprovementTrend(userId, { weeks = 8 } = {}) {
  const requestedWeeks = Number.parseInt(weeks, 10);
  const weekCount = Number.isFinite(requestedWeeks)
    ? Math.min(52, Math.max(1, requestedWeeks))
    : 8;
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - weekCount * 7);

  const { data, error } = await supabase
    .from('game_results')
    .select('correct_count, incorrect_count, finished_at, created_at')
    .eq('user_id', userId)
    // Use the actual completion timestamp when available. Keep rows with a
    // recent creation timestamp as a fallback for legacy/incomplete records.
    .or(`finished_at.gte.${since.toISOString()},created_at.gte.${since.toISOString()}`)
    .order('created_at', { ascending: true });

  if (error) throw error;
  if (!data?.length) return [];

  const buckets = new Map();
  for (const row of data) {
    const date = new Date(row.finished_at || row.created_at);
    if (Number.isNaN(date.getTime())) continue;
    const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const weekday = day.getUTCDay() || 7;
    day.setUTCDate(day.getUTCDate() + 4 - weekday);
    const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((day - yearStart) / 86400000) + 1) / 7);
    const key = `${day.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
    const bucket = buckets.get(key) || { correct: 0, total: 0, date: day.toISOString() };
    const correct = Number(row.correct_count) || 0;
    const incorrect = Number(row.incorrect_count) || 0;
    bucket.correct += correct;
    bucket.total += correct + incorrect;
    buckets.set(key, bucket);
  }

  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([week, bucket]) => ({
    week,
    date: bucket.date,
    accuracy: bucket.total ? Math.round((bucket.correct / bucket.total) * 100) : 0,
  }));
}

// Returns a simple list of strengths and weaknesses derived from the
// per-subject performance records already in the DB.
export async function getInsights(userId) {
  const records = await performanceRepository.findPerformanceByUserId(userId);

  if (!records || records.length === 0) return [];

  const insights = [];

  const withAccuracy = records
    .filter((r) => r.total_answered >= 5)
    .map((r) => ({
      subjectName: r.subjects?.name ?? 'Unknown',
      accuracy:    r.total_answered > 0
        ? Math.round((r.total_correct / r.total_answered) * 100)
        : 0,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  if (withAccuracy.length > 0) {
    const best = withAccuracy[0];
    insights.push({
      type:    'strength',
      message: `You perform best in ${best.subjectName} with ${best.accuracy}% accuracy.`,
    });
  }

  if (withAccuracy.length > 1) {
    const worst = withAccuracy[withAccuracy.length - 1];
    if (worst.accuracy < 60) {
      insights.push({
        type:    'weakness',
        message: `${worst.subjectName} needs more practice — you're at ${worst.accuracy}% accuracy.`,
      });
    }
  }

  return insights;
}

// ISO week number helper (no external dependency needed)
function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}