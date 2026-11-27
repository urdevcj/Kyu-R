import supabase from '../config/supabase.js';
import { AppError } from './errorHandler.js';

export async function quizOwnership(req, res, next) {
  try {
    const quizId = req.params.quizId;

    if (!quizId) {
      return next(new AppError('Quiz ID is required.', 400));
    }

    const { data, error } = await supabase
      .from('quizzes')
      .select('owner_id')
      .eq('id', quizId)
      .single();

    if (error || !data) {
      return next(new AppError('Quiz not found.', 404));
    }

    if (data.owner_id !== req.user.uid) {
      return next(new AppError('You do not have permission to modify this quiz.', 403));
    }

    next();
  } catch {
    next(new AppError('Failed to verify quiz ownership.', 500));
  }
}