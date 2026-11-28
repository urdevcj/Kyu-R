import supabase from '../config/supabase.js';

export async function findQuestionsByQuizId(quizId) {
  const { data, error } = await supabase
    .from('questions')
    .select(`
      id,
      quiz_id,
      type,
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
    `)
    .eq('quiz_id', quizId)
    .order('position', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function findQuestionById(questionId) {
  const { data, error } = await supabase
    .from('questions')
    .select(`
      id,
      quiz_id,
      type,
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
    `)
    .eq('id', questionId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function saveQuestion({ quizId, questionId, text, explanation, difficulty, position, choices }) {
  const { data, error } = await supabase.rpc('save_quiz_question', {
    p_quiz_id: quizId,
    p_question_id: questionId ?? null,
    p_text: text,
    p_explanation: explanation ?? null,
    p_difficulty: difficulty,
    p_position: position,
    p_choices: choices,
  });

  if (error) throw error;
  return data;
}

export async function reorderQuestions(quizId, questionIds) {
  const { data, error } = await supabase.rpc('reorder_quiz_questions', {
    p_quiz_id: quizId,
    p_question_ids: questionIds,
  });

  if (error) throw error;
  return data ?? [];
}

export async function updateQuestion(questionId, updates) {
  const { data, error } = await supabase
    .from('questions')
    .update(updates)
    .eq('id', questionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteQuestion(quizId, questionId) {
  const { error } = await supabase.rpc('delete_quiz_question', {
    p_quiz_id: quizId,
    p_question_id: questionId,
  });
  if (error) throw error;
}

export async function countQuestionsByQuizId(quizId) {
  const { count, error } = await supabase
    .from('questions')
    .select('id', { count: 'exact', head: true })
    .eq('quiz_id', quizId);

  if (error) throw error;
  return count ?? 0;
}
