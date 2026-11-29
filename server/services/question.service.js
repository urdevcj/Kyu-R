import * as questionRepository from '../repositories/question.repository.js';
import * as validationService from './validation.service.js';
import { AppError } from '../middleware/errorHandler.js';

async function runQuestionWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error?.code === 'P0001') {
      const status = error.message === 'Question not found.' || error.message === 'Quiz not found.' ? 404
        : error.message?.startsWith('Quiz ownership has changed') || error.message?.startsWith('Unpublish the quiz') || error.message?.startsWith('Cannot delete quiz content') || error.message?.startsWith('Cannot modify quiz content') || error.message?.startsWith('Cannot add answer choices') ? 409
        : 422;
      throw new AppError(error.message || 'The question operation could not be completed.', status);
    }

    if (error?.code === '23505') {
      throw new AppError('An answer choice or question position conflicts with an existing item.', 409);
    }

    if (error?.code === '23514') {
      throw new AppError('The question or answer choice does not satisfy the database constraints.', 422);
    }

    if (error?.code === '23503') {
      throw new AppError('The quiz or question is no longer available.', 404);
    }

    throw error;
  }
}

function validateQuestionPayload({ text, difficulty, choices, explanation }) {
  const validation = validationService.validateQuestion({ text, difficulty, choices, explanation });
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 422);
  }
}

export async function createQuestion(payload, ownerId) {
  const { quizId, text, explanation, difficulty, position, choices } = payload;
  validateQuestionPayload({ text, explanation, difficulty, choices });

  return runQuestionWrite(() => questionRepository.saveQuestion({
    quizId,
    ownerId,
    questionId: null,
    text,
    explanation,
    difficulty,
    position,
    choices,
  }));
}

export async function updateQuestion(quizId, questionId, payload, ownerId) {
  const existing = await questionRepository.findQuestionById(questionId);

  if (!existing || existing.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  const updates = {
    text: payload.text ?? existing.text,
    explanation: payload.explanation ?? existing.explanation,
    difficulty: payload.difficulty ?? existing.difficulty,
    position: payload.position ?? existing.position,
  };

  const mergedChoices = payload.choices ?? existing.answer_choices.map((choice) => ({
    id: choice.id,
    text: choice.text,
    isCorrect: choice.is_correct,
    position: choice.position,
  }));

  validateQuestionPayload({
    text: updates.text,
    explanation: updates.explanation,
    difficulty: updates.difficulty,
    choices: mergedChoices,
  });

  return runQuestionWrite(() => questionRepository.saveQuestion({
    quizId,
    ownerId,
    questionId,
    ...updates,
    choices: mergedChoices,
  }));
}

export async function deleteQuestion(quizId, questionId, ownerId) {
  const existing = await questionRepository.findQuestionById(questionId);

  if (!existing || existing.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  await runQuestionWrite(() => questionRepository.deleteQuestion(quizId, ownerId, questionId));
}

export async function reorderQuestions(quizId, questionIds, ownerId) {
  const questions = await runQuestionWrite(() => questionRepository.reorderQuestions(quizId, ownerId, questionIds));
  return questions;
}

export async function getQuestionsByQuizId(quizId) {
  return questionRepository.findQuestionsByQuizId(quizId);
}

export async function getQuestionById(quizId, questionId) {
  const question = await questionRepository.findQuestionById(questionId);

  if (!question || question.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  return question;
}
