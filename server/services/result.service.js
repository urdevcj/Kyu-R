import supabase               from '../config/supabase.js';
import * as resultRepository  from '../repositories/result.repository.js';
import { buildFinalRankings } from './scoring.service.js';
import { retryWrite }         from '../utils/retryWrite.js';

export async function saveLanGameResults(roomCode, room) {
  if (!room?.resultId) throw new Error('A stable LAN result ID is required.');
  const players = Object.fromEntries(Object.entries(room.players).map(([userId, player]) => [userId, {
    ...player,
    questionIds: player.questionIds ?? room.questionIds,
    answeredQuestions: player.answeredQuestions ?? [],
    correctQuestions: player.correctQuestions ?? [],
    submittedAnswers: player.submittedAnswers ?? {},
  }]));
  await saveGameResults(roomCode, { ...room, players });
}

export async function saveGameResults(roomCode, room) {
  const rankings = buildFinalRankings(room.players);

  const sessionRecord = await retryWrite(() => createSessionRecord(roomCode, room));

  await retryWrite(async () => {
    const results = rankings.map(player => ({
      session_id:      sessionRecord.id,
      user_id:         player.userId,
      score:           player.score,
      correct_count:   player.correctCount,
      incorrect_count: player.incorrectCount,
      finish_rank:     player.rank,
      finished_at:     player.finishedAt
        ? new Date(player.finishedAt).toISOString()
        : null,
    }));

    await resultRepository.createManyGameResults(results);
  });

  await retryWrite(async () => {
    const answerRows = [];
    for (const player of rankings) {
      const submittedAnswers = player.submittedAnswers ?? {};
      const playerQuestionIds = room.mode === 'normal'
        ? (room.players[player.userId]?.questionIds ?? room.questionIds)
        : room.questionIds;

      for (const questionId of playerQuestionIds) {
        const choiceId = submittedAnswers[questionId] ?? null;
        answerRows.push({
          session_id: sessionRecord.id,
          user_id: player.userId,
          question_id: questionId,
          selected_choice_id: choiceId,
          is_correct: choiceId != null && (player.correctQuestions ?? []).includes(questionId),
        });
      }
    }
    for (let offset = 0; offset < answerRows.length; offset += 500) {
      const batch = answerRows.slice(offset, offset + 500);
      const { error } = await supabase
        .from('game_answers')
        .upsert(batch, { onConflict: 'session_id,user_id,question_id' });
      if (error) throw error;
    }
  });

  await retryWrite(async () => {
    const questionRows = [];
    for (const player of rankings) {
      const playerQuestionIds = room.mode === 'normal'
        ? (room.players[player.userId]?.questionIds ?? room.questionIds)
        : room.questionIds;

      playerQuestionIds.forEach((questionId, index) => {
        questionRows.push({
          session_id: sessionRecord.id,
          user_id: player.userId,
          question_id: questionId,
          position: index + 1,
        });
      });
    }

    for (let offset = 0; offset < questionRows.length; offset += 500) {
      const batch = questionRows.slice(offset, offset + 500);
      const { error } = await supabase
        .from('game_session_player_questions')
        .upsert(batch, { onConflict: 'session_id,user_id,question_id' });
      if (error) throw error;
    }
  });

  await retryWrite(async () => {
    const historyRows = rankings.map(player => ({
      user_id:    player.userId,
      session_id: sessionRecord.id,
      quiz_id:    room.quizId ?? null,
    }));

    const { error } = await supabase.from('quiz_history').upsert(historyRows, { onConflict: 'user_id,session_id' });
    if (error) throw error;
  });

  await retryWrite(() => updatePerformanceRecords(rankings, room, sessionRecord.id));
  await retryWrite(() => completeSessionRecord(sessionRecord.id));
}

async function createSessionRecord(roomCode, room) {
  const { data, error } = await supabase
    .from('game_sessions')
    .upsert({
      room_code:      roomCode,
      lan_result_id:  room.resultId ?? null,
      host_id:        room.hostId,
      quiz_id:        room.quizId ?? null,
      mode:           room.mode,
      status:         'in_progress',
      is_public:      room.isPublic,
      player_limit:   room.playerLimit,
      question_count: room.questionIds.length,
      started_at:     room.startedAt
        ? new Date(room.startedAt).toISOString()
        : null,
      ended_at: null,
    }, { onConflict: 'room_code', ignoreDuplicates: true })
    .select()
    .maybeSingle();

  if (error) throw error;
  if (data) {
    if (room.resultId && data.lan_result_id !== room.resultId) throw new Error('The room code is already associated with a different result.');
    return data;
  }

  // A retry or concurrent finalizer may have created this session already.
  // Never overwrite its status or ended_at when recovering the existing row.
  const { data: existing, error: lookupError } = await supabase
    .from('game_sessions')
    .select('*')
    .eq('room_code', roomCode)
    .single();

  if (lookupError) throw lookupError;
  if (room.resultId && existing.lan_result_id !== room.resultId) throw new Error('The room code is already associated with a different result.');
  return existing;
}

async function completeSessionRecord(sessionId) {
  const { error } = await supabase
    .from('game_sessions')
    .update({
      status: 'completed',
      ended_at: new Date().toISOString(),
    })
    .eq('id', sessionId)
    .neq('status', 'completed');

  if (error) throw error;
}

async function updatePerformanceRecords(rankings, room, sessionId) {
  const questionSubjects = await fetchQuestionSubjects(room.questionIds);

  for (const player of rankings) {
    const subjectTotals = {};

    for (const [questionId, subjectId] of Object.entries(questionSubjects)) {
      const answered = player.answeredQuestions?.includes(questionId);
      if (!answered) continue;

      if (!subjectTotals[subjectId]) {
        subjectTotals[subjectId] = { correct: 0, incorrect: 0 };
      }

      const wasCorrect = room.players[player.userId]
        ?.correctQuestions?.includes(questionId);

      if (wasCorrect) {
        subjectTotals[subjectId].correct += 1;
      } else {
        subjectTotals[subjectId].incorrect += 1;
      }
    }

    for (const [subjectId, totals] of Object.entries(subjectTotals)) {
      const { error } = await supabase.rpc('apply_session_performance_record', {
        p_session_id: sessionId,
        p_user_id:    player.userId,
        p_subject_id: parseInt(subjectId, 10),
        p_correct:    totals.correct,
        p_incorrect:  totals.incorrect,
      });

      if (error) throw error;
    }
  }
}

async function fetchQuestionSubjects(questionIds) {
  const subjects = {};
  const pageSize = 500;

  for (let offset = 0; offset < questionIds.length; offset += pageSize) {
    const batchIds = questionIds.slice(offset, offset + pageSize);
    const { data, error } = await supabase
      .from('questions')
      .select('id, quizzes ( subject_id )')
      .in('id', batchIds)
      .order('id', { ascending: true });

    if (error) throw error;

    for (const question of data ?? []) {
      if (question.quizzes?.subject_id != null) {
        subjects[question.id] = question.quizzes.subject_id;
      }
    }
  }

  return subjects;
}

