import supabase from '../config/supabase.js';

export async function findQuizHistory(userId, limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('quiz_history')
    .select(`
      id, quiz_id, session_id, played_at,
      quizzes ( id, title, difficulty ),
      game_sessions (
        mode,
        question_count,
        game_results ( user_id, score, correct_count, incorrect_count, finish_rank ),
        game_session_questions (
          position,
          questions ( quizzes ( title ) )
        )
      )
    `)
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;

  return (data ?? []).map((row) => {
    const session = row.game_sessions ?? {};
    const results = session.game_results ?? [];
    const ownResult = results.find((result) => result.user_id === userId);
    const sessionQuizTitles = [...new Set((session.game_session_questions ?? [])
      .map((item) => item.questions?.quizzes?.title)
      .filter(Boolean))];
    const quizTitle = row.quizzes?.title
      ?? (sessionQuizTitles.length === 1 ? sessionQuizTitles[0]
        : sessionQuizTitles.length > 1 ? 'Mixed Quiz' : null);
    return {
      id: row.session_id,
      quizId: row.quiz_id,
      quizTitle,
      difficulty: row.quizzes?.difficulty ?? null,
      playedAt: row.played_at,
      gameMode: session.mode ?? null,
      score: ownResult?.score ?? 0,
      rank: ownResult?.finish_rank ?? null,
      totalPlayers: results.length || null,
      correctCount: ownResult?.correct_count ?? 0,
      totalQuestions: session.question_count ?? 0,
    };
  });
}

export async function deleteQuizHistoryForUser(userId) {
  const { count, error } = await supabase
    .from('quiz_history')
    .delete({ count: 'exact' })
    .eq('user_id', userId);
  if (error) throw error;
  return count ?? 0;
}

export async function deleteCompletedGameSession(sessionId) {
  const { data, error } = await supabase.rpc('delete_completed_game_session', {
    p_session_id: sessionId,
  });
  if (error) throw error;
  return data?.[0] ?? null;
}
