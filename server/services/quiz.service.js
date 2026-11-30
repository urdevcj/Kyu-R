import * as quizRepository from '../repositories/quiz.repository.js';
import * as subjectRepository from '../repositories/subject.repository.js';
import * as validationService from './validation.service.js';
import * as userRepository from '../repositories/user.repository.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

async function attachQuizOwners(quizzes) {
  if (!Array.isArray(quizzes) || quizzes.length === 0) return quizzes;

  const ownerIds = [...new Set(quizzes.map((quiz) => quiz.owner_id ?? quiz.ownerId).filter(Boolean).map(String))];
  if (!ownerIds.length) return quizzes.map((quiz) => ({ ...quiz, owner: null }));

  const users = await userRepository.findUsersByIds(ownerIds);
  const activeUsers = users.filter((user) => !String(user.email ?? '').toLowerCase().endsWith('@deleted.invalid'));
  const fallbacks = await resolveAvatarFallbacks(activeUsers);
  const usersById = new Map(users.map((user) => [String(user.id), user]));

  return quizzes.map((quiz) => {
    const ownerId = String(quiz.owner_id ?? quiz.ownerId ?? '');
    const user = usersById.get(ownerId);
    if (!user) return { ...quiz, owner: null };

    const isDeletedAccount = String(user.email ?? '').toLowerCase().endsWith('@deleted.invalid');
    const avatarFallback = isDeletedAccount ? null : fallbacks.get(ownerId);
    return {
      ...quiz,
      owner: {
        id: user.id,
        username: isDeletedAccount ? null : user.username,
        displayName: isDeletedAccount ? 'Deleted Account' : user.display_name || user.username || 'Quiz creator',
        isDeletedAccount,
        avatarUrl: isDeletedAccount ? null : user.avatar_url ?? null,
        gravatarUrl: avatarFallback?.gravatarUrl ?? null,
        googlePhotoUrl: avatarFallback?.googlePhotoUrl ?? null,
      },
    };
  });
}

function rethrowQuizDatabaseError(error) {
  if (error instanceof AppError) throw error;

  if (error?.code === 'P0001') {
    const status = error.message === 'Quiz not found.' ? 404
      : error.message?.startsWith('Quiz ownership has changed') || error.message?.startsWith('Unpublish the quiz') || error.message?.startsWith('Cannot delete quiz content') || error.message?.startsWith('Cannot modify quiz content') ? 409
      : 422;
    throw new AppError(error.message || 'The quiz operation could not be completed.', status);
  }

  if (error?.code === '23503') {
    throw new AppError('The selected subject or language is no longer available.', 422);
  }

  if (error?.code === '23505') {
    throw new AppError('A conflicting quiz or language association already exists.', 409);
  }

  if (error?.code === '23514') {
    throw new AppError('The quiz data does not satisfy the database constraints.', 422);
  }

  throw error;
}

async function runQuizWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    rethrowQuizDatabaseError(error);
  }
}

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

export async function createQuiz(ownerId, payload) {
  const { title, description, subjectId, difficulty, languageIds } = payload;
  const normalizedLanguageIds = await validateSubjectAndLanguages(subjectId, languageIds);

  const quizId = await runQuizWrite(() => quizRepository.createQuizWithLanguages({
    owner_id: ownerId,
    subject_id: subjectId,
    title,
    description,
    difficulty,
    language_ids: normalizedLanguageIds,
  }));

  return {
    id: quizId,
    owner_id: ownerId,
    subject_id: subjectId,
    title,
    description: description ?? null,
    difficulty,
    status: 'draft',
    quiz_languages: normalizedLanguageIds.map((language_id) => ({ language_id })),
  };
}

export async function updateQuiz(quizId, payload, ownerId) {
  const existing = await quizRepository.findQuizById(quizId);
  if (!existing) throw new AppError('Quiz not found.', 404);
  if (existing.status === 'published') {
    throw new AppError('Unpublish the quiz before editing it.', 409);
  }

  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title;
  if (payload.description !== undefined) updates.description = payload.description;
  if (payload.difficulty !== undefined) updates.difficulty = payload.difficulty;

  if (payload.subjectId !== undefined) {
    const subject = await subjectRepository.findSubjectById(payload.subjectId);
    if (!subject || !subject.is_active) {
      throw new AppError('The selected subject is no longer available. Please choose a different one.', 422);
    }
    updates.subject_id = payload.subjectId;
  }

  const existingLanguageIds = (existing.quiz_languages ?? []).map((link) => Number(link.language_id));
  const nextLanguageIds = payload.languageIds !== undefined
    ? await validateSubjectAndLanguages(
      payload.subjectId ?? existing.subject_id,
      payload.languageIds,
      existingLanguageIds
    )
    : null;

  await runQuizWrite(() => quizRepository.updateQuizWithLanguages(quizId, ownerId, updates, nextLanguageIds));

  return {
    ...existing,
    ...updates,
    quiz_languages: nextLanguageIds
      ? nextLanguageIds.map((language_id) => ({ language_id }))
      : existing.quiz_languages ?? [],
  };
}

export async function publishQuiz(quizId, ownerId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);

  const validationResult = await validationService.validateQuizForPublish(quizId);
  if (!validationResult.valid) throw new AppError(validationResult.errors[0], 422);

  await runQuizWrite(() => quizRepository.publishQuizAtomically(quizId, ownerId));
  return { ...quiz, status: 'published' };
}

export async function unpublishQuiz(quizId, ownerId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);
  if (quiz.status !== 'published') {
    throw new AppError('This quiz is not currently published.', 409);
  }

  await runQuizWrite(() => quizRepository.unpublishQuizAtomically(quizId, ownerId));
  return { ...quiz, status: 'unpublished' };
}

export async function deleteQuiz(quizId, ownerId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);
  if (quiz.status === 'published') {
    throw new AppError('Unpublish the quiz before deleting it.', 422);
  }
  await runQuizWrite(() => quizRepository.deleteQuiz(quizId, ownerId));
}

export async function getQuizById(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz) throw new AppError('Quiz not found.', 404);
  return (await attachQuizOwners([quiz]))[0];
}

export async function getPublishedQuizzes(filters) {
  const result = await quizRepository.findPublishedQuizzes(filters);
  return { ...result, quizzes: await attachQuizOwners(result.quizzes ?? []) };
}

export async function getQuizzesByOwner(ownerId) {
  const quizzes = await quizRepository.findQuizzesByOwner(ownerId);
  return attachQuizOwners(quizzes.map((quiz) => ({ ...quiz, owner_id: ownerId })));
}
