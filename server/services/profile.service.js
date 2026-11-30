import * as profileRepository from '../repositories/profile.repository.js';
import * as quizRepository from '../repositories/quiz.repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

function pagination(query = {}) {
  const limitValue = Number.parseInt(query.limit, 10);
  const offsetValue = Number.parseInt(query.offset, 10);
  return {
    limit: Number.isFinite(limitValue) ? Math.min(100, Math.max(1, limitValue)) : 20,
    offset: Number.isFinite(offsetValue) ? Math.max(0, offsetValue) : 0,
  };
}

export async function getHistory(userId, query) {
  return profileRepository.findQuizHistory(userId, ...Object.values(pagination(query)));
}

export async function getSavedQuizzes(userId, query) {
  return profileRepository.findSavedQuizzes(userId, ...Object.values(pagination(query)));
}

export async function saveQuiz(userId, quizId) {
  const quiz = await quizRepository.findQuizById(quizId);
  if (!quiz || quiz.status !== 'published') {
    throw new AppError('Quiz not found.', 404);
  }
  return profileRepository.saveQuizForUser(userId, quizId);
}

export async function unsaveQuiz(userId, quizId) {
  await profileRepository.unsaveQuizForUser(userId, quizId);
}

export async function checkQuizSaved(userId, quizId) {
  return { saved: await profileRepository.isQuizSavedByUser(userId, quizId) };
}
