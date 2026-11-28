import * as quizRepository    from '../repositories/quiz.repository.js';
import * as subjectRepository from '../repositories/subject.repository.js';
import * as validationService from './validation.service.js';
import supabase               from '../config/supabase.js';
import { AppError }           from '../middleware/errorHandler.js';

async function validateSubjectAndLanguages(subjectId, languageIds) {
  const subject = await subjectRepository.findSubjectById(subjectId);

  if (!subject || !subject.is_active) {
    throw new AppError('The selected subject is no longer available. Please choose a different one.', 422);
  }

  const { data: languages, error } = await supabase
    .from('languages')
    .select('id')
    .in('id', languageIds)
    .eq('is_active', true);

  if (error) throw error;

  if (languages.length !== languageIds.length) {
    throw new AppError('One or more selected languages are no longer available.', 422);
  }
}

async function syncLanguageTags(quizId, languageIds) {
  const { error: deleteError } = await supabase.from('quiz_languages').delete().eq('quiz_id', quizId);
  if (deleteError) throw deleteError;

  if (languageIds.length === 0) return;

  const { error } = await supabase
    .from('quiz_languages')
    .insert(languageIds.map(id => ({ quiz_id: quizId, language_id: id })));

  if (error) throw error;
}

export async function createQuiz(ownerId, payload) {
  const { title, description, subjectId, difficulty, languageIds } = payload;

  await validateSubjectAndLanguages(subjectId, languageIds);

  const quiz = await quizRepository.createQuiz({
    owner_id:   ownerId,
    subject_id: subjectId,
    title,
    description,
    difficulty,
  });

  await syncLanguageTags(quiz.id, languageIds);

  return quizRepository.findQuizById(quiz.id);
}

export async function updateQuiz(quizId, payload) {
  const updates = {};

  if (payload.title       !== undefined) updates.title       = payload.title;
  if (payload.description !== undefined) updates.description = payload.description;
  if (payload.difficulty  !== undefined) updates.difficulty  = payload.difficulty;
  if (payload.status      !== undefined) updates.status      = payload.status;

  if (payload.subjectId !== undefined) {
    const subject = await subjectRepository.findSubjectById(payload.subjectId);
    if (!subject || !subject.is_active) {
      throw new AppError('The selected subject is no longer available. Please choose a different one.', 422);
    }
    updates.subject_id = payload.subjectId;
  }

  if (Object.keys(updates).length > 0) {
    await quizRepository.updateQuiz(quizId, updates);
  }

  if (payload.languageIds !== undefined) {
    if (payload.subjectId !== undefined) {
      await validateSubjectAndLanguages(payload.subjectId, payload.languageIds);
    } else {
      const existing = await quizRepository.findQuizById(quizId);
      await validateSubjectAndLanguages(existing.subject_id, payload.languageIds);
    }
    await syncLanguageTags(quizId, payload.languageIds);
  }

  return quizRepository.findQuizById(quizId);
}

export async function publishQuiz(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);

  if (!quiz) {
    throw new AppError('Quiz not found.', 404);
  }

  const validationResult = await validationService.validateQuizForPublish(quizId);

  if (!validationResult.valid) {
    throw new AppError(validationResult.errors[0], 422);
  }

  return quizRepository.updateQuiz(quizId, { status: 'published' });
}

export async function unpublishQuiz(quizId) {
  return quizRepository.updateQuiz(quizId, { status: 'unpublished' });
}

export async function deleteQuiz(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);

  if (!quiz) {
    throw new AppError('Quiz not found.', 404);
  }

  if (quiz.status === 'published') {
    throw new AppError('Unpublish the quiz before deleting it.', 422);
  }

  await quizRepository.deleteQuiz(quizId);
}

export async function getQuizById(quizId) {
  const quiz = await quizRepository.findQuizById(quizId);

  if (!quiz) {
    throw new AppError('Quiz not found.', 404);
  }

  return quiz;
}

export async function getPublishedQuizzes(filters) {
  return quizRepository.findPublishedQuizzes(filters);
}

export async function getQuizzesByOwner(ownerId) {
  return quizRepository.findQuizzesByOwner(ownerId);
}