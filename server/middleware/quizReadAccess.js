import supabase from '../config/supabase.js';
import { AppError } from './errorHandler.js';

export async function quizReadAccess(req, res, next) {
  try {
    const quizId = req.params.quizId;
    if (!quizId) {
      return next(new AppError('Quiz ID is required.', 400));
    }

    const { data: quiz, error } = await supabase
      .from('quizzes')
      .select('id, owner_id, status')
      .eq('id', quizId)
      .maybeSingle();

    if (error) throw error;
    if (!quiz) {
      return next(new AppError('Quiz not found.', 404));
    }

    const isOwner = quiz.owner_id === req.user.uid;
    let isCollaborator = false;

    if (!isOwner) {
      const { data: collaborator, error: collaboratorError } = await supabase
        .from('quiz_collaborators')
        .select('user_id')
        .eq('quiz_id', quizId)
        .eq('user_id', req.user.uid)
        .maybeSingle();

      if (collaboratorError) throw collaboratorError;
      isCollaborator = Boolean(collaborator);
    }

    if (quiz.status !== 'published' && !isOwner && !isCollaborator) {
      return next(new AppError('Quiz not found.', 404));
    }

    req.quiz = quiz;
    req.quizCanViewAnswers = isOwner || isCollaborator;
    return next();
  } catch (error) {
    return next(error);
  }
}

export async function quizParticipantAccess(req, res, next) {
  try {
    const quizId = req.params.quizId;
    if (!quizId) {
      return next(new AppError('Quiz ID is required.', 400));
    }

    const { data: quiz, error } = await supabase
      .from('quizzes')
      .select('id, owner_id, status')
      .eq('id', quizId)
      .maybeSingle();

    if (error) throw error;
    if (!quiz) {
      return next(new AppError('Quiz not found.', 404));
    }

    if (quiz.owner_id === req.user.uid) {
      req.quiz = quiz;
      return next();
    }

    const { data: collaborator, error: collaboratorError } = await supabase
      .from('quiz_collaborators')
      .select('user_id')
      .eq('quiz_id', quizId)
      .eq('user_id', req.user.uid)
      .maybeSingle();

    if (collaboratorError) throw collaboratorError;
    if (!collaborator) {
      return next(new AppError('Quiz not found.', 404));
    }

    req.quiz = quiz;
    return next();
  } catch (error) {
    return next(error);
  }
}
