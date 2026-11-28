import * as quizRepository from '../repositories/quiz.repository.js';
import * as subjectRepository from '../repositories/subject.repository.js';
import * as validationService from './validation.service.js';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

function normalizeLanguageIds(languageIds) {
  if (!Array.isArray(languageIds) || languageIds.length === 0) {
    throw new AppError('Select at least one language for this quiz.', 422);
  }

  const normalized = languageIds.map(Number);
  if (normalized.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
    throw new AppError('One or more selected language IDs are invalid.', 422);
  }

  if (new Set(normalized).size !== normalized.length) {
    throw new AppError('A language cannot be selected more than once.', 422);
  }

  return normalized;
}

async function validateSubjectAndLanguages(subjectId, languageIds, allowedInactiveIds = []) {
  const subject = await subjectRepository.findSubjectById(subjectId);
  if (!subject || !subject.is_active) {
    throw new AppError('The selected subject is no longer available. Please choose a different one.', 422);
  }

  const normalizedIds = normalizeLanguageIds(languageIds);
  const { data: languages, error } = await supabase
    .from('languages')
    .select('id, is_active')
    .in('id', normalizedIds);

  if (error) throw error;
  const allowedInactive = new Set(allowedInactiveIds.map(Number));
  const validIds = new Set((languages ?? [])
    .filter((language) => language.is_active || allowedInactive.has(Number(language.id)))
    .map((language) => Number(language.id)));
  if (normalizedIds.some((id) => !validIds.has(id))) {
    throw new AppError('One or more selected languages are inactive or no longer available. Remove them or choose active languages.', 422);
  }

  return normalizedIds;
}

async function syncLanguageTags(quizId, languageIds) {
  const desiredIds = [...new Set(languageIds)];
  const { data: currentLinks, error: readError } = await supabase
    .from('quiz_languages')
    .select('language_id')
    .eq('quiz_id', quizId);

  if (readError) throw readError;

  const currentIds = new Set((currentLinks ?? []).map((link) => Number(link.language_id)));
  const desiredSet = new Set(desiredIds);
  const toInsert = desiredIds.filter((id) => !currentIds.has(id));
  const toDelete = [...currentIds].filter((id) => !desiredSet.has(id));

  if (toInsert.length) {
    const { error } = await supabase
      .from('quiz_languages')
      .insert(toInsert.map((languageId) => ({ quiz_id: quizId, language_id: languageId })));
    if (error) throw error;
  }

  if (toDelete.length) {
    const { error } = await supabase
      .from('quiz_languages')
      .delete()
      .eq('quiz_id', quizId)
      .in('language_id', toDelete);
    if (error) throw error;
  }
}

export async function createQuiz(ownerId, payload) {
  const { title, description, subjectId, difficulty, languageIds } = payload;
  const normalizedLanguageIds = await validateSubjectAndLanguages(subjectId, languageIds);

  const quiz = await quizRepository.createQuiz({
    owner_id: ownerId,
    subject_id: subjectId,
    title,
    description,
    difficulty,
  });

  try {
    await syncLanguageTags(quiz.id, normalizedLanguageIds);
  } catch (error) {
    await quizRepository.deleteQuiz(quiz.id).catch((rollbackError) => {
      console.error('Failed to roll back quiz after language-tag creation failed:', rollbackError);
    });
    throw error;
  }

  return quizRepository.findQuizById(quiz.id);
}

export async function updateQuiz(quizId, payload) {
  const existing = await quizRepository.findQuizById(quizId);
  if (!existing) throw new AppError('Quiz not found.', 404);

  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title;
  if (payload.description !== undefined) updates.description = payload.description;
  if (payload.difficulty !== undefined) updates.difficulty = payload.difficulty;
  if (payload.status !== undefined) updates.status = payload.status;

  if (payload.subjectId !== undefined) {
    const subject = await subjectRepository.findSubjectById(payload.subjectId);
    if (!subject || !subject.is_active) {
      throw new AppError('The selected subject is no longer available. Please choose a different one.', 422);
    }
    updates.subject_id = payload.subjectId;
  }

  const nextSubjectId = payload.subjectId ?? existing.subject_id;
  const existingLanguageIds = (existing.quiz_languages ?? []).map((link) => Number(link.language_id));
  const nextLanguageIds = payload.languageIds !== undefined
    ? await validateSubjectAndLanguages(nextSubjectId, payload.languageIds, existingLanguageIds)
    : null;

  if (Object.keys(updates).length) {
    await quizRepository.updateQuiz(quizId, updates);
  }

  if (nextLanguageIds) {
    await syncLanguageTags(quizId, nextLanguageIds);
  }

  return quizRepository.findQuizById(quizId);
}

export async function publishQuiz(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);

  const validationResult = await validationService.validateQuizForPublish(quizId);
  if (!validationResult.valid) throw new AppError(validationResult.errors[0], 422);

  return quizRepository.updateQuiz(quizId, { status: 'published' });
}

export async function unpublishQuiz(quizId) {
  return quizRepository.updateQuiz(quizId, { status: 'unpublished' });
}

export async function deleteQuiz(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);
  if (quiz.status === 'published') {
    throw new AppError('Unpublish the quiz before deleting it.', 422);
  }
  await quizRepository.deleteQuiz(quizId);
}

export async function getQuizById(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);
  return quiz;
}

export async function getPublishedQuizzes(filters) {
  return quizRepository.findPublishedQuizzes(filters);
}

export async function getQuizzesByOwner(ownerId) {
  return quizRepository.findQuizzesByOwner(ownerId);
}
