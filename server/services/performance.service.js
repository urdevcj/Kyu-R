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
  const since = new Date();
  since.setDate(since.getDate() - Number(weeks) * 7);

  const { data, error } = await supabase
    .from('results')
    .select('score, total_questions, played_at')
    .eq('user_id', userId)
    .gte('played_at', since.toISOString())
    .order('played_at', { ascending: true });

  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Bucket by ISO week label (e.g. "2026-W47")
  const buckets = {};
  for (const row of data) {
    const d    = new Date(row.played_at);
    const year = d.getFullYear();
    const week = getISOWeek(d);
    const key  = `${year}-W${String(week).padStart(2, '0')}`;

    if (!buckets[key]) buckets[key] = { correct: 0, total: 0 };
    buckets[key].correct += row.score          ?? 0;
    buckets[key].total   += row.total_questions ?? 0;
  }

  return Object.entries(buckets).map(([week, { correct, total }]) => ({
    week,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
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