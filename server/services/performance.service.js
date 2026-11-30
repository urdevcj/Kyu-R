import * as performanceRepository from '../repositories/performance.repository.js';
import * as userRepository from '../repositories/user.repository.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';
import supabase                   from '../config/supabase.js';
import { AppError }               from '../middleware/errorHandler.js';

export async function getGlobalLeaderboard(userId, { page = 1, pageSize = 25 } = {}) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safePageSize = Math.min(50, Math.max(1, Number.parseInt(pageSize, 10) || 25));
  const rows = await performanceRepository.findGlobalLeaderboard(
    userId,
    safePageSize,
    (safePage - 1) * safePageSize
  );

  const userIds = [...new Set(rows.map((row) => row.user_id).filter(Boolean))];
  const users = await userRepository.findUsersByIds(userIds);
  const avatarFallbacks = await resolveAvatarFallbacks(users);
  const usersById = new Map(users.map((user) => [String(user.id), user]));

  const normalizeEntry = (row) => {
    const user = usersById.get(String(row.user_id));
    const fallback = avatarFallbacks.get(String(row.user_id));
    return {
      rank: Number(row.rank),
      userId: row.user_id,
      username: row.username,
      displayName: row.display_name,
      avatarUrl: user?.avatar_url ?? null,
      gravatarUrl: fallback?.gravatarUrl ?? null,
      googlePhotoUrl: fallback?.googlePhotoUrl ?? null,
      totalScore: Number(row.total_score) || 0,
      gamesPlayed: Number(row.games_played) || 0,
      wins: Number(row.wins) || 0,
      totalCorrect: Number(row.total_correct) || 0,
      totalAnswered: Number(row.total_answered) || 0,
      accuracy: Number(row.accuracy) || 0,
      lastPlayedAt: row.last_played_at,
      isCurrentUser: Boolean(row.is_current_user),
    };
  };

  const normalizedRows = rows.map(normalizeEntry);
  const entries = normalizedRows.filter((entry) => entry.rank >= (safePage - 1) * safePageSize + 1
    && entry.rank <= safePage * safePageSize);
  const myEntry = normalizedRows.find((entry) => entry.isCurrentUser) ?? null;
  const totalPlayers = Number(rows[0]?.total_players) || 0;

  return {
    entries,
    myEntry,
    totalPlayers,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.ceil(totalPlayers / safePageSize),
  };
}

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


export async function getResearchSummary() {
  const records = await performanceRepository.findAllPerformanceRecords();
  const participantIds = new Set();
  const subjects = new Map();
  let totalQuestionsAnswered = 0;
  let totalCorrect = 0;

  for (const record of records ?? []) {
    participantIds.add(record.user_id);
    const answered = Number(record.total_answered) || 0;
    const correct = Number(record.total_correct) || 0;
    totalQuestionsAnswered += answered;
    totalCorrect += correct;
    const key = record.subject_id;
    const entry = subjects.get(key) ?? {
      subject: record.subjects?.name ?? 'Unknown',
      participants: new Set(),
      answered: 0,
      correct: 0,
    };
    entry.participants.add(record.user_id);
    entry.answered += answered;
    entry.correct += correct;
    subjects.set(key, entry);
  }

  const { count: totalSessions, error: countError } = await supabase
    .from('game_sessions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'completed');
  if (countError) throw countError;

  const { data: recentSessionRows, error: sessionsError } = await supabase
    .from('game_sessions')
    .select('id, quiz_id, created_at')
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(10);
  if (sessionsError) throw sessionsError;

  const sessionIds = (recentSessionRows ?? []).map((session) => session.id);
  const quizIds = [...new Set((recentSessionRows ?? []).map((session) => session.quiz_id).filter(Boolean))];
  const [{ data: resultRows, error: resultsError }, { data: quizRows, error: quizzesError }] = await Promise.all([
    sessionIds.length
      ? supabase.from('game_results').select('session_id, correct_count, incorrect_count, user_id').in('session_id', sessionIds)
      : Promise.resolve({ data: [], error: null }),
    quizIds.length
      ? supabase.from('quizzes').select('id, title').in('id', quizIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (resultsError) throw resultsError;
  if (quizzesError) throw quizzesError;

  const quizzesById = new Map((quizRows ?? []).map((quiz) => [quiz.id, quiz.title]));
  const resultsBySession = new Map();
  for (const result of resultRows ?? []) {
    if (!resultsBySession.has(result.session_id)) resultsBySession.set(result.session_id, []);
    resultsBySession.get(result.session_id).push(result);
  }
  const recentSessions = (recentSessionRows ?? []).map((session) => {
    const results = resultsBySession.get(session.id) ?? [];
    const correct = results.reduce((sum, row) => sum + (Number(row.correct_count) || 0), 0);
    const total = results.reduce((sum, row) => sum + (Number(row.correct_count) || 0) + (Number(row.incorrect_count) || 0), 0);
    return {
      id: session.id,
      quizTitle: quizzesById.get(session.quiz_id) ?? 'Unknown quiz',
      playedAt: session.created_at,
      participantCount: new Set(results.map((row) => row.user_id)).size,
      averageAccuracy: total ? Math.round((correct / total) * 100) : 0,
    };
  });

  return {
    totalParticipants: participantIds.size,
    totalSessions: totalSessions ?? 0,
    averageAccuracy: totalQuestionsAnswered ? Math.round((totalCorrect / totalQuestionsAnswered) * 100) : 0,
    totalQuestionsAnswered,
    subjectBreakdown: [...subjects.values()].map((entry) => ({
      subject: entry.subject,
      participants: entry.participants.size,
      averageAccuracy: entry.answered ? Math.round((entry.correct / entry.answered) * 100) : 0,
    })),
    recentSessions,
    dataAsOf: new Date().toISOString(),
  };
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