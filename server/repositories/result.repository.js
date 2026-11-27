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
    .insert(results)
    .select();

  if (error) throw error;
  return data;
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
    .order('score', { ascending: false });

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
    .order('finished_at', { ascending: false });

  if (error) throw error;
  return data;
}