import * as questionRepository from '../repositories/question.repository.js';
import * as validationService  from './validation.service.js';
import supabase                from '../config/supabase.js';
import { AppError }            from '../middleware/errorHandler.js';

async function syncAnswerChoices(questionId, choices) {
  const { error: deleteError } = await supabase.from('answer_choices').delete().eq('question_id', questionId);
  if (deleteError) throw deleteError;

  const { error } = await supabase
    .from('answer_choices')
    .insert(choices.map(choice => ({
      question_id: questionId,
      text:        choice.text,
      is_correct:  choice.isCorrect,
      position:    choice.position,
    })));

  if (error) throw error;
}

export async function createQuestion(payload) {
  const { quizId, text, explanation, difficulty, position, choices } = payload;

  const validation = validationService.validateQuestion({ text, difficulty, choices });

  if (!validation.valid) {
    throw new AppError(validation.errors[0], 422);
  }

  const question = await questionRepository.createQuestion({
    quiz_id:     quizId,
    text,
    explanation,
    difficulty,
    position,
    type:        'multiple_choice',
  });

  await syncAnswerChoices(question.id, choices);

  return questionRepository.findQuestionById(question.id);
}

export async function updateQuestion(quizId, questionId, payload) {
  const existing = await questionRepository.findQuestionById(questionId);

  if (!existing || existing.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  const updates = {};

  if (payload.text        !== undefined) updates.text        = payload.text;
  if (payload.explanation !== undefined) updates.explanation = payload.explanation;
  if (payload.difficulty  !== undefined) updates.difficulty  = payload.difficulty;
  if (payload.position    !== undefined) updates.position    = payload.position;

  const mergedQuestion = {
    text:       updates.text       ?? existing.text,
    difficulty: updates.difficulty ?? existing.difficulty,
    choices:    payload.choices    ?? existing.answer_choices.map((choice) => ({
      text: choice.text,
      isCorrect: choice.is_correct,
      position: choice.position,
    })),
  };

  const validation = validationService.validateQuestion(mergedQuestion);

  if (!validation.valid) {
    throw new AppError(validation.errors[0], 422);
  }

  if (Object.keys(updates).length > 0) {
    await questionRepository.updateQuestion(questionId, updates);
  }

  if (payload.choices !== undefined) {
    await syncAnswerChoices(questionId, payload.choices);
  }

  return questionRepository.findQuestionById(questionId);
}

export async function deleteQuestion(quizId, questionId) {
  const existing = await questionRepository.findQuestionById(questionId);

  if (!existing || existing.quiz_id !== quizId) {
    throw new AppError('Question not found.', 404);
  }

  await questionRepository.deleteQuestion(questionId);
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