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
  return data;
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
    .single();

  if (error) throw error;
  return data;
}

export async function createQuestion(question) {
  const { data, error } = await supabase
    .from('questions')
    .insert(question)
    .select()
    .single();

  if (error) throw error;
  return data;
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

export async function deleteQuestion(questionId) {
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', questionId);

  if (error) throw error;
}

export async function countQuestionsByQuizId(quizId) {
  const { count, error } = await supabase
    .from('questions')
    .select('id', { count: 'exact', head: true })
    .eq('quiz_id', quizId);

  if (error) throw error;
  return count;
}