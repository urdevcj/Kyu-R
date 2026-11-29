import supabase from '../config/supabase.js';

export async function findReviewDataBySessionId(sessionId, userId) {
  const { data: result, error: resultError } = await supabase
    .from('game_results')
    .select(`
      session_id, finished_at,
      game_sessions (
        mode, quiz_id,
        quizzes (
          title,
          subjects ( name ),
          questions (
            id, text, explanation, difficulty, position,
            answer_choices ( id, text, is_correct, position ),
            quizzes ( title, subjects ( name ) )
          )
        )
      )
    `)
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .maybeSingle();

  if (resultError) throw resultError;
  if (!result) return null;

  const { data: playerQuestions, error: playerQuestionsError } = await supabase
    .from('game_session_player_questions')
    .select(`
      position,
      questions (
        id, text, explanation, difficulty, position,
        answer_choices ( id, text, is_correct, position ),
        quizzes ( title, subjects ( name ) )
      )
    `)
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .order('position', { ascending: true });

  if (playerQuestionsError) throw playerQuestionsError;

  let questions = (playerQuestions ?? [])
    .map((row) => row.questions)
    .filter(Boolean);

  if (!questions.length) {
    const { data: sessionQuestions, error: questionsError } = await supabase
      .from('game_session_questions')
      .select(`
        position,
        questions (
          id, text, explanation, difficulty, position,
          answer_choices ( id, text, is_correct, position ),
          quizzes ( title, subjects ( name ) )
        )
      `)
      .eq('session_id', sessionId)
      .order('position', { ascending: true });

    if (questionsError) throw questionsError;
    questions = (sessionQuestions ?? [])
      .map((row) => row.questions)
      .filter(Boolean);
  }

  const { data: answers, error: answersError } = await supabase
    .from('game_answers')
    .select('question_id, selected_choice_id, is_correct')
    .eq('session_id', sessionId)
    .eq('user_id', userId);

  if (answersError) throw answersError;

  const legacyQuestions = (result.game_sessions?.quizzes?.questions ?? [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  return {
    ...result,
    questions: questions.length ? questions : legacyQuestions,
    answers: answers ?? [],
  };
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
