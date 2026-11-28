import * as reviewRepository from '../repositories/review.repository.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getSmartReview(sessionId, userId) {
  const data = await reviewRepository.findReviewDataBySessionId(sessionId, userId);
  if (!data) throw new AppError('Review data not found for this session.', 404);

  const session = data.game_sessions ?? {};
  const quiz = session.quizzes ?? {};
  const answerByQuestion = new Map((data.answers ?? []).map((answer) => [answer.question_id, answer]));
  const questions = (quiz.questions ?? [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((question) => {
      const answer = answerByQuestion.get(question.id);
      return {
        id: question.id,
        text: question.text,
        explanation: question.explanation ?? null,
        difficulty: question.difficulty,
        subject: quiz.subjects ? { name: quiz.subjects.name } : null,
        answeredCorrectly: answer?.is_correct === true,
        submittedChoiceId: answer?.selected_choice_id ?? null,
        answerChoices: (question.answer_choices ?? []).slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map((choice) => ({
          id: choice.id,
          text: choice.text,
          isCorrect: choice.is_correct,
          position: choice.position,
        })),
      };
    });

  const incorrectCount = questions.filter((question) => !question.answeredCorrectly).length;
  return {
    sessionId,
    quizTitle: quiz.title ?? null,
    gameMode: session.mode ?? null,
    playedAt: data.finished_at ?? null,
    totalQuestions: questions.length,
    incorrectCount,
    questions,
  };
}
