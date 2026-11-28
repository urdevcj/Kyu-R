import * as questionRepository from '../repositories/question.repository.js';
import * as validationService from './validation.service.js';
import { AppError } from '../middleware/errorHandler.js';

function validateQuestionPayload({ text, difficulty, choices, explanation }) {
  const validation = validationService.validateQuestion({ text, difficulty, choices, explanation });
  if (!validation.valid) {
    throw new AppError(validation.errors[0], 422);
  }
}

export async function createQuestion(payload) {
  const { quizId, text, explanation, difficulty, position, choices } = payload;
  validateQuestionPayload({ text, explanation, difficulty, choices });

  const questionId = await questionRepository.saveQuestion({
    quizId,
    questionId: null,
    text,
    explanation,
    difficulty,
    position,
    choices,
  });

  return {
    id: questionId,
    quiz_id: quizId,
    type: 'multiple_choice',
    text,
    explanation: explanation ?? null,
    difficulty,
    position,
    answer_choices: choices.map((choice) => ({
      text: choice.text,
      is_correct: Boolean(choice.isCorrect),
      position: choice.position,
    })),
  };
}

export async function updateQuestion(quizId, questionId, payload) {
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

  await questionRepository.saveQuestion({
    quizId,
    questionId,
    ...updates,
    choices: mergedChoices,
  });

  return {
    ...existing,
    ...updates,
    answer_choices: mergedChoices.map((choice) => ({
      text: choice.text,
      is_correct: Boolean(choice.isCorrect),
      position: choice.position,
    })),
  };
}

export async function deleteQuestion(quizId, questionId) {
  const existing = await questionRepository.findQuestionById(questionId);

  if (!existing || existing.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  await questionRepository.deleteQuestion(quizId, questionId);
}

export async function reorderQuestions(quizId, questionIds) {
  const questions = await questionRepository.reorderQuestions(quizId, questionIds);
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
