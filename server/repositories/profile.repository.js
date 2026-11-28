import supabase from '../config/supabase.js';

export async function findQuizHistory(userId, limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('quiz_history')
    .select(`
      id, quiz_id, session_id, played_at,
      quizzes ( id, title, difficulty ),
      game_sessions ( mode, question_count, game_results ( user_id, score, correct_count, incorrect_count, finish_rank ) )
    `)
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;

  return (data ?? []).map((row) => {
    const session = row.game_sessions ?? {};
    const results = session.game_results ?? [];
    const ownResult = results.find((result) => result.user_id === userId);
    return {
      id: row.session_id,
      quizId: row.quiz_id,
      quizTitle: row.quizzes?.title ?? null,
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

export async function findSavedQuizzes(userId, limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('saved_quizzes')
    .select(`saved_at, quizzes!inner ( id, owner_id, title, description, difficulty, status, created_at, subjects ( name ), owner:users!quizzes_owner_id_fkey ( display_name, avatar_url ), questions ( count ), game_sessions ( count ), quiz_languages ( language_id, languages ( name ) ) )`)
    .eq('user_id', userId)
    .order('saved_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return (data ?? []).map((row) => {
    const quiz = row.quizzes;
    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      subject: quiz.subjects ? { name: quiz.subjects.name } : null,
      difficulty: quiz.difficulty,
      questionCount: quiz.questions?.[0]?.count ?? 0,
      playCount: quiz.game_sessions?.[0]?.count ?? 0,
      owner: quiz.owner ? { displayName: quiz.owner.display_name, avatarUrl: quiz.owner.avatar_url } : null,
      createdAt: quiz.created_at,
      savedAt: row.saved_at,
      isSaved: true,
    };
  });
}

export async function saveQuizForUser(userId, quizId) {
  const { data, error } = await supabase
    .from('saved_quizzes')
    .upsert({ user_id: userId, quiz_id: quizId }, { onConflict: 'user_id,quiz_id', ignoreDuplicates: true })
    .select('user_id, quiz_id, saved_at')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function unsaveQuizForUser(userId, quizId) {
  const { error } = await supabase.from('saved_quizzes').delete().eq('user_id', userId).eq('quiz_id', quizId);
  if (error) throw error;
}

export async function isQuizSavedByUser(userId, quizId) {
  const { data, error } = await supabase.from('saved_quizzes').select('quiz_id').eq('user_id', userId).eq('quiz_id', quizId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}
