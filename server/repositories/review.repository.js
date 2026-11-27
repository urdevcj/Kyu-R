import supabase from '../config/supabase.js';

export async function findReviewDataBySessionId(sessionId, userId) {
  const { data, error } = await supabase
    .from('game_results')
    .select(`
      id,
      session_id,
      game_sessions (
        quiz_id,
        mode,
        quizzes (
          title,
          questions (
            id,
            text,
            explanation,
            difficulty,
            position,
            answer_choices (
              id,
              text,
              is_correct,
              position
            )
          )
        )
      )
    `)
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function findIncorrectAnswersBySessionId(sessionId, userId) {
  const { data, error } = await supabase
    .from('quiz_history')
    .select(`
      session_id,
      game_sessions (
        mode,
        quizzes (
          title,
          questions (
            id,
            text,
            explanation,
            answer_choices (
              id,
              text,
              is_correct
            )
          )
        )
      )
    `)
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}