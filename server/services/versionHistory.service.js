import * as versionHistoryRepository from '../repositories/versionHistory.repository.js';
import * as questionRepository       from '../repositories/question.repository.js';
import * as quizRepository           from '../repositories/quiz.repository.js';
import { AppError }                  from '../middleware/errorHandler.js';

export async function saveVersion(quizId, savedBy) {
  const quiz      = await quizRepository.findQuizById(quizId);
  const questions = await questionRepository.findQuestionsByQuizId(quizId);

  if (!quiz) {
    throw new AppError('Quiz not found.', 404);
  }

  const snapshot = {
    quiz: {
      title:       quiz.title,
      description: quiz.description,
      difficulty:  quiz.difficulty,
      subjectId:   quiz.subject_id,
      languageIds: quiz.quiz_languages?.map(l => l.language_id) ?? [],
    },
    questions: questions.map(q => ({
      id:          q.id,
      text:        q.text,
      explanation: q.explanation,
      difficulty:  q.difficulty,
      position:    q.position,
      choices:     q.answer_choices.map(c => ({
        id:        c.id,
        text:      c.text,
        isCorrect: c.is_correct,
        position:  c.position,
      })),
    })),
  };

  return versionHistoryRepository.createVersion(quizId, snapshot, savedBy);
}

export async function getVersions(quizId) {
  return versionHistoryRepository.findVersionsByQuizId(quizId);
}

export async function getVersion(quizId, versionNum) {
  const version = await versionHistoryRepository.findVersionByNumber(quizId, versionNum);

  if (!version) {
    throw new AppError('Version not found.', 404);
  }

  return version;
}

export async function revertToVersion(quizId, versionNum, revertedBy) {
  const version = await versionHistoryRepository.findVersionByNumber(quizId, versionNum);

  if (!version) {
    throw new AppError('Version not found.', 404);
  }

  // Save current state before overwriting it.
  await saveVersion(quizId, revertedBy);

  const { quiz, questions } = version.snapshot;

  await quizRepository.updateQuiz(quizId, {
    title:       quiz.title,
    description: quiz.description,
    difficulty:  quiz.difficulty,
    subject_id:  quiz.subjectId,
  });

  for (const question of questions) {
    await questionRepository.updateQuestion(question.id, {
      text:        question.text,
      explanation: question.explanation,
      difficulty:  question.difficulty,
      position:    question.position,
    });
  }

  return quizRepository.findQuizById(quizId);
}