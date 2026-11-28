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
  const rows = await versionHistoryRepository.findVersionsByQuizId(quizId);
  return rows.map((row) => ({
    id: row.id,
    versionNum: row.version_num,
    savedAt: row.saved_at,
    savedBy: row.users ? { username: row.users.username, displayName: row.users.display_name } : null,
  }));
}

export async function getVersion(quizId, versionId) {
  const version = await versionHistoryRepository.findVersionById(quizId, versionId);

  if (!version) {
    throw new AppError('Version not found.', 404);
  }

  return {
    id: version.id,
    versionNum: version.version_num,
    snapshot: version.snapshot,
    savedAt: version.saved_at,
    savedBy: version.saved_by,
  };
}

export async function revertToVersion(quizId, versionId, revertedBy) {
  const version = await versionHistoryRepository.findVersionById(quizId, versionId);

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