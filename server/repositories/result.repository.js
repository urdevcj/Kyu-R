import supabase from '../config/supabase.js';

export async function createGameResult(result) {
  const { data, error } = await supabase
    .from('game_results')
    .insert(result)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createManyGameResults(results) {
  const { data, error } = await supabase
    .from('game_results')
    .upsert(results, { onConflict: 'session_id,user_id' })
    .select();

  if (error) throw error;
  return data;
}

export async function isSessionParticipant(sessionId, userId) {
  const { data, error } = await supabase
    .from('game_results')
    .select('id')
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export async function findResultsBySessionId(sessionId) {
  const { data, error } = await supabase
    .from('game_results')
    .select(`
      id,
      user_id,
      score,
      correct_count,
      incorrect_count,
      finish_rank,
      finished_at,
      users ( username, display_name, avatar_url )
    `)
    .eq('session_id', sessionId)
    .order('finish_rank', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findResultsByUserId(userId) {
  const { data, error } = await supabase
    .from('game_results')
    .select(`
      id,
      session_id,
      score,
      correct_count,
      incorrect_count,
      finish_rank,
      finished_at,
      game_sessions ( mode, created_at, quiz_id )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false, foreignTable: 'game_sessions' });

  if (error) throw error;
  return data;
}

export async function findResultSummaryByRoomCode(roomCode, userId) {
  const { data, error } = await supabase
    .from('game_sessions')
    .select(`id, quiz_id, mode, question_count, game_results ( user_id, correct_count )`)
    .eq('room_code', roomCode)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const ownResult = (data.game_results ?? []).find((row) => row.user_id === userId);
  if (!ownResult) return null;
  return {
    sessionId: data.id,
    quizId: data.quiz_id,
    gameMode: data.mode,
    totalQuestions: data.question_count,
    myCorrect: ownResult.correct_count,
  };
}
