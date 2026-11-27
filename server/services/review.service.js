import * as reviewRepository from '../repositories/review.repository.js';
import { AppError }          from '../middleware/errorHandler.js';

export async function getSmartReview(sessionId, userId) {
  const data = await reviewRepository.findReviewDataBySessionId(sessionId, userId);

  if (!data) {
    throw new AppError('Review data not found for this session.', 404);
  }

  const session  = data.game_sessions;
  const quiz     = session?.quizzes;
  const questions = quiz?.questions ?? [];

  const answered  = data.game_sessions?.answeredQuestions ?? [];
  const correct   = data.game_sessions?.correctQuestions  ?? [];

  const incorrectQuestions = questions
    .filter(q => answered.includes(q.id) && !correct.includes(q.id))
    .map(q => ({
      id:          q.id,
      text:        q.text,
      explanation: q.explanation ?? null,
      difficulty:  q.difficulty,
      choices:     q.answer_choices.map(c => ({
        id:        c.id,
        text:      c.text,
        isCorrect: c.is_correct,
        position:  c.position,
      })),
    }));

  return {
    sessionId,
    quizTitle:          quiz?.title ?? null,
    mode:               session?.mode ?? null,
    totalQuestions:     questions.length,
    incorrectCount:     incorrectQuestions.length,
    incorrectQuestions,
  };
}