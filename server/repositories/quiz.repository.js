import supabase from '../config/supabase.js';

export async function findQuizById(quizId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`
      id,
      owner_id,
      subject_id,
      title,
      description,
      difficulty,
      status,
      created_at,
      updated_at,
      subjects ( name ),
      quiz_languages ( language_id, languages ( name ) )
    `)
    .eq('id', quizId)
    .single();

  if (error) throw error;
  return data;
}

export async function findPublishedQuizzes({ subjectId, difficulty, languageId, search, limit = 20, offset = 0 }) {
  let query = supabase
    .from('quizzes')
    .select(`
      id,
      owner_id,
      subject_id,
      title,
      description,
      difficulty,
      created_at,
      subjects ( name ),
      quiz_languages ( language_id, languages ( name ) )
    `, { count: 'exact' })
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (subjectId)   query = query.eq('subject_id', subjectId);
  if (difficulty)  query = query.eq('difficulty', difficulty);
  if (search)      query = query.ilike('title', `%${search}%`);
  if (languageId) {
    query = query.in('id',
      supabase.from('quiz_languages').select('quiz_id').eq('language_id', languageId)
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return { quizzes: data, total: count };
}

export async function findQuizzesByOwner(ownerId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`
      id,
      title,
      description,
      difficulty,
      status,
      created_at,
      updated_at,
      subjects ( name ),
      quiz_languages ( language_id, languages ( name ) )
    `)
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createQuiz(quiz) {
  const { data, error } = await supabase
    .from('quizzes')
    .insert(quiz)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateQuiz(quizId, updates) {
  const { data, error } = await supabase
    .from('quizzes')
    .update(updates)
    .eq('id', quizId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteQuiz(quizId) {
  const { error } = await supabase
    .from('quizzes')
    .delete()
    .eq('id', quizId);

  if (error) throw error;
}