import supabase from '../config/supabase.js';

async function attachQuestionCounts(quizzes) {
  if (!Array.isArray(quizzes) || quizzes.length === 0) return quizzes;

  const quizIds = quizzes.map((quiz) => quiz.id).filter(Boolean);
  if (!quizIds.length) return quizzes;

  const { data: questions, error } = await supabase
    .from('questions')
    .select('quiz_id')
    .in('quiz_id', quizIds);
  if (error) throw error;

  const countsByQuiz = new Map();
  for (const question of questions ?? []) {
    countsByQuiz.set(question.quiz_id, (countsByQuiz.get(question.quiz_id) ?? 0) + 1);
  }

  return quizzes.map((quiz) => ({
    ...quiz,
    question_count: countsByQuiz.get(quiz.id) ?? 0,
  }));
}

async function attachLanguageTags(quizzes) {
  if (!Array.isArray(quizzes) || quizzes.length === 0) return quizzes;
  const quizIds = quizzes.map((quiz) => quiz.id).filter(Boolean);
  const { data: links, error: linkError } = await supabase
    .from('quiz_languages')
    .select('quiz_id, language_id')
    .in('quiz_id', quizIds);
  if (linkError) throw linkError;

  const languageIds = [...new Set((links ?? []).map((link) => link.language_id).filter((id) => id != null))];
  let languagesById = new Map();
  if (languageIds.length) {
    const { data: languages, error: languageError } = await supabase
      .from('languages')
      .select('id, name')
      .in('id', languageIds);
    if (languageError) throw languageError;
    languagesById = new Map((languages ?? []).map((language) => [language.id, language]));
  }

  const linksByQuiz = new Map();
  for (const link of links ?? []) {
    const language = languagesById.get(link.language_id);
    if (!linksByQuiz.has(link.quiz_id)) linksByQuiz.set(link.quiz_id, []);
    linksByQuiz.get(link.quiz_id).push({ language_id: link.language_id, languages: language ? { name: language.name } : null });
  }
  return quizzes.map((quiz) => ({ ...quiz, quiz_languages: linksByQuiz.get(quiz.id) ?? [] }));
}

export async function findQuizById(quizId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('id, owner_id, subject_id, title, description, difficulty, status, created_at, updated_at, subjects ( name )')
    .eq('id', quizId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return (await attachQuestionCounts(await attachLanguageTags([data])))[0];
}

export async function findPublishedQuizzes({ subjectId, difficulty, languageIds = [], languageId, search, limit = 20, offset = 0 }) {
  let query = supabase
    .from('quizzes')
    .select('id, owner_id, subject_id, title, description, difficulty, created_at, subjects ( name )', { count: 'exact' })
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (subjectId) query = query.eq('subject_id', subjectId);
  if (difficulty) query = query.eq('difficulty', difficulty);
  if (search) query = query.ilike('title', `%${search}%`);
  const selectedLanguageIds = [...new Set((languageIds.length ? languageIds : languageId ? [languageId] : []).map(Number).filter((id) => Number.isSafeInteger(id) && id > 0))];
  if (selectedLanguageIds.length) {
    const { data: matchingLinks, error: languageError } = await supabase
      .from('quiz_languages')
      .select('quiz_id')
      .in('language_id', selectedLanguageIds);
    if (languageError) throw languageError;
    const matchingIds = [...new Set((matchingLinks ?? []).map((row) => row.quiz_id))];
    if (!matchingIds.length) return { quizzes: [], total: 0 };
    query = query.in('id', matchingIds);
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return { quizzes: await attachQuestionCounts(await attachLanguageTags(data ?? [])), total: count ?? 0 };
}

export async function findQuizzesByOwner(ownerId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('id, title, description, difficulty, status, created_at, updated_at, subjects ( name )')
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return attachQuestionCounts(await attachLanguageTags(data ?? []));
}

export async function countOwnedQuizzes(ownerId) {
  const { count, error } = await supabase
    .from('quizzes')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', ownerId);
  if (error) throw error;
  return count ?? 0;
}

export async function createQuizWithLanguages({ owner_id, subject_id, title, description, difficulty, language_ids }) {
  const { data, error } = await supabase.rpc('create_quiz_with_languages', {
    p_owner_id: owner_id,
    p_subject_id: subject_id,
    p_title: title,
    p_description: description ?? null,
    p_difficulty: difficulty,
    p_language_ids: language_ids,
  });
  if (error) throw error;
  return data;
}

export async function updateQuizWithLanguages(quizId, ownerId, updates, languageIds) {
  const { data, error } = await supabase.rpc('update_quiz_with_languages', {
    p_quiz_id: quizId,
    p_owner_id: ownerId,
    p_updates: updates,
    p_language_ids: languageIds,
  });
  if (error) throw error;
  return data;
}

export async function publishQuizAtomically(quizId, ownerId) {
  const { data, error } = await supabase.rpc('publish_quiz', {
    p_quiz_id: quizId,
    p_owner_id: ownerId,
  });
  if (error) throw error;
  return data;
}

export async function unpublishQuizAtomically(quizId, ownerId) {
  const { data, error } = await supabase.rpc('unpublish_quiz', {
    p_quiz_id: quizId,
    p_owner_id: ownerId,
  });
  if (error) throw error;
  return data;
}

export async function deleteQuiz(quizId, ownerId) {
  const { error } = await supabase.rpc('delete_quiz', {
    p_quiz_id: quizId,
    p_owner_id: ownerId,
  });
  if (error) throw error;
}
