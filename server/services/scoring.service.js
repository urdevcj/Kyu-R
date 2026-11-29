import supabase            from '../config/supabase.js';
import { calcRushScore, calcNormalScore } from '../utils/scoring.js';
import { getTimeRemaining }              from '../utils/timer.js';

export async function calcRushPoints(room, questionId) {
  const { data: question, error } = await supabase
    .from('questions')
    .select('difficulty')
    .eq('id', questionId)
    .single();

  if (error) throw error;

  const timeRemaining = getTimeRemaining(room.startTime, room.durationMs);

  return calcRushScore(question.difficulty, timeRemaining, room.durationMs);
}

export async function calcNormalPoints(room, questionId, userId) {
  const { data: question, error } = await supabase
    .from('questions')
    .select('difficulty')
    .eq('id', questionId)
    .single();

  if (error) throw error;

  const players = Object.values(room.players);
  const totalPlayers = players.length;
  const finishPosition = players.filter(p => p.finishedAt != null && p.isForfeited !== true).length + 1;

  return calcNormalScore(question.difficulty, finishPosition, totalPlayers);
}

function compareRankings(a, b) {
  const scoreDifference = (b.score ?? 0) - (a.score ?? 0);
  if (scoreDifference !== 0) return scoreDifference;

  const aFinish = a.finishedAt == null ? Number.POSITIVE_INFINITY : Number(a.finishedAt);
  const bFinish = b.finishedAt == null ? Number.POSITIVE_INFINITY : Number(b.finishedAt);
  const finishDifference = aFinish - bFinish;
  if (Number.isFinite(finishDifference) && finishDifference !== 0) return finishDifference;

  return String(a.userId).localeCompare(String(b.userId));
}

export function buildFinalRankings(players) {
  return Object.entries(players)
    .map(([userId, player]) => ({
      userId,
      score:         player.score ?? 0,
      correctCount:  player.correctCount  ?? 0,
      incorrectCount: player.incorrectCount ?? 0,
      finishedAt:    player.finishedAt ?? null,
      answeredQuestions: player.answeredQuestions ?? [],
      correctQuestions: player.correctQuestions ?? [],
      submittedAnswers: player.submittedAnswers ?? {},
    }))
    .sort(compareRankings)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
export function buildPublicRankings(players) {
  return Object.entries(players)
    .map(([userId, player]) => ({
      userId,
      score: player.score ?? 0,
      correctCount: player.correctCount ?? 0,
      incorrectCount: player.incorrectCount ?? 0,
      finishedAt: player.finishedAt ?? null,
    }))
    .sort(compareRankings)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
