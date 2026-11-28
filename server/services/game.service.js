import redis                  from '../config/redis.js';
import supabase               from '../config/supabase.js';
import * as roomService       from './room.service.js';
import * as scoringService    from './scoring.service.js';
import * as resultService     from './result.service.js';
import { getStartTime, isExpired } from '../utils/timer.js';
import { AppError }           from '../middleware/errorHandler.js';

export async function startGame(roomCode, hostId, io) {
  const room = await roomService.getRoomState(roomCode);

  if (room.hostId !== hostId) {
    throw new AppError('Only the host can start the game.', 403);
  }

  if (room.status !== 'waiting') {
    throw new AppError('Game has already started.', 409);
  }

  if (Object.keys(room.players).length === 0) {
    throw new AppError('Cannot start a game with no players.', 422);
  }

  await roomService.updateRoomState(roomCode, { status: 'in_progress' });

  io.to(roomCode).emit('game:starting', { roomCode });

  await startQuestion(roomCode, 0, io);
}

export async function startQuestion(roomCode, questionIndex, io) {
  const room = await roomService.getRoomState(roomCode);

  if (questionIndex >= room.questionIds.length) {
    await endGame(roomCode, io);
    return;
  }

  const questionId = room.questionIds[questionIndex];

  const { data: question, error } = await supabase
    .from('questions')
    .select(`
      id,
      text,
      difficulty,
      answer_choices ( id, text, position )
    `)
    .eq('id', questionId)
    .single();

  if (error) throw error;

  const startTime    = getStartTime();
  const durationMs   = question.timer_ms ?? 30_000;

  await roomService.updateRoomState(roomCode, {
    currentIndex: questionIndex,
    startTime,
    durationMs,
  });

  // is_correct is stripped before sending — clients never see the answer.
  io.to(roomCode).emit('game:question_start', {
    question: {
      ...question,
      choices: question.answer_choices ?? [],
    },
    questionIndex,
    totalQuestions: room.questionIds.length,
    startTime,
    duration: durationMs / 1000,
  });

  setTimeout(() => endQuestion(roomCode, questionIndex, io), durationMs);
}

export async function endQuestion(roomCode, questionIndex, io) {
  const room = await roomService.getRoomState(roomCode);

  // Guard against double-firing if the question already progressed.
  if (room.currentIndex !== questionIndex) return;

  const questionId = room.questionIds[questionIndex];

  const { data: correct, error } = await supabase
    .from('answer_choices')
    .select('id')
    .eq('question_id', questionId)
    .eq('is_correct', true)
    .single();

  if (error) throw error;

  io.to(roomCode).emit('game:question_ended', {
    result: { questionIndex, correctChoiceId: correct.id },
    rankings: scoringService.buildFinalRankings(room.players),
  });

  await startQuestion(roomCode, questionIndex + 1, io);
}

export async function submitAnswer(roomCode, userId, questionId, choiceId, io) {
  const room = await roomService.getRoomState(roomCode);

  if (room.status !== 'in_progress') {
    throw new AppError('No active game in this room.', 409);
  }

  const player = room.players[userId];

  if (!player) {
    throw new AppError('Player not found in this room.', 404);
  }

  if (room.questionIds?.[room.currentIndex] !== questionId) {
    throw new AppError('This question is not currently active.', 409);
  }

  if (isExpired(room.startTime, room.durationMs)) {
    throw new AppError('The time for this question has expired.', 409);
  }

  // Ignore duplicate submissions for the same question.
  if (player.answeredQuestions?.includes(questionId)) return;

  const { data: choice, error } = await supabase
    .from('answer_choices')
    .select('is_correct, question_id')
    .eq('id', choiceId)
    .single();

  if (error || !choice) throw new AppError('Invalid answer choice.', 422);
  if (choice.question_id !== questionId) throw new AppError('Choice does not belong to this question.', 422);

  const points = choice.is_correct
    ? await scoringService.calcRushPoints(room, questionId)
    : 0;

  const updatedPlayer = {
    ...player,
    score:            (player.score ?? 0) + points,
    correctCount: choice.is_correct ? (player.correctCount ?? 0) + 1 : (player.correctCount ?? 0),
    incorrectCount: choice.is_correct ? (player.incorrectCount ?? 0) : (player.incorrectCount ?? 0) + 1,
    answeredQuestions: [...(player.answeredQuestions ?? []), questionId],
    correctQuestions: choice.is_correct ? [...(player.correctQuestions ?? []), questionId] : (player.correctQuestions ?? []),
    submittedAnswers: { ...(player.submittedAnswers ?? {}), [questionId]: choiceId },
  };

  await roomService.updateRoomState(roomCode, {
    players: { ...room.players, [userId]: updatedPlayer },
  });

  const rankings = scoringService.buildFinalRankings({
    ...room.players,
    [userId]: updatedPlayer,
  });

  io.to(roomCode).emit('game:leaderboard_update', { rankings });

  return {
    score: updatedPlayer.score,
    isCorrect: choice.is_correct,
    points,
  };
}

export async function endGame(roomCode, io) {
  const room = await roomService.getRoomState(roomCode);

  await roomService.updateRoomState(roomCode, { status: 'completed' });

  io.to(roomCode).emit('game:finished', {
    finalRankings: scoringService.buildFinalRankings(room.players),
  });

  await resultService.saveGameResults(roomCode, room);
  await roomService.releaseRoomCapacity(roomCode, room);
}