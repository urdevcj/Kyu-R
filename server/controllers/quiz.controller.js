import * as quizService from '../services/quiz.service.js';

export async function createQuiz(req, res, next) {
  try {
    const quiz = await quizService.createQuiz(req.user.uid, req.body);
    res.status(201).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function getQuizById(req, res, next) {
  try {
    const quiz = await quizService.getQuizById(req.params.quizId);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function getPublishedQuizzes(req, res, next) {
  try {
    const { subjectId, difficulty, languageId, search, limit, offset } = req.query;

    const result = await quizService.getPublishedQuizzes({
      subjectId:  subjectId  ? parseInt(subjectId,  10) : undefined,
      languageId: languageId ? parseInt(languageId, 10) : undefined,
      difficulty: difficulty ?? undefined,
      search:     search     ?? undefined,
      limit:      limit      ? parseInt(limit,      10) : 20,
      offset:     offset     ? parseInt(offset,     10) : 0,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getOwnQuizzes(req, res, next) {
  try {
    const quizzes = await quizService.getQuizzesByOwner(req.user.uid);
    res.status(200).json({ quizzes });
  } catch (error) {
    next(error);
  }
}

export async function updateQuiz(req, res, next) {
  try {
    const quiz = await quizService.updateQuiz(req.params.quizId, req.body);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function publishQuiz(req, res, next) {
  try {
    const quiz = await quizService.publishQuiz(req.params.quizId);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function unpublishQuiz(req, res, next) {
  try {
    const quiz = await quizService.unpublishQuiz(req.params.quizId);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuiz(req, res, next) {
  try {
    await quizService.deleteQuiz(req.params.quizId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}