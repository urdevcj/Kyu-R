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
    const { subjectId, difficulty, languageId, languageIds, search, limit, offset } = req.query;
    const rawLanguageIds = typeof languageIds === 'string' && languageIds.length
      ? languageIds.split(',')
      : languageId ? [languageId] : [];
    const parsedLanguageIds = rawLanguageIds.map((value) => Number(value));
    if (parsedLanguageIds.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
      return res.status(400).json({ message: 'Language filters must contain valid positive integer IDs.' });
    }

    const difficultyMap = {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      expert: 'Expert',
    };
    const normalizedDifficulty = typeof difficulty === 'string'
      ? difficultyMap[difficulty.trim().toLowerCase()]
      : undefined;
    if (difficulty && !normalizedDifficulty) {
      return res.status(400).json({ message: 'Difficulty must be Easy, Medium, Hard, or Expert.' });
    }

    const hasSubjectFilter = subjectId !== undefined && String(subjectId).trim() !== '';
    const parsedSubjectId = hasSubjectFilter ? Number(subjectId) : undefined;
    const parsedLimit = limit === undefined ? 20 : Number(limit);
    const parsedOffset = offset === undefined ? 0 : Number(offset);
    if (
      (parsedSubjectId !== undefined && (!Number.isSafeInteger(parsedSubjectId) || parsedSubjectId <= 0)) ||
      !Number.isSafeInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100 ||
      !Number.isSafeInteger(parsedOffset) || parsedOffset < 0
    ) {
      return res.status(400).json({ message: 'Invalid quiz filters or pagination values.' });
    }

    const result = await quizService.getPublishedQuizzes({
      subjectId: parsedSubjectId,
      languageIds: parsedLanguageIds.length ? [...new Set(parsedLanguageIds)] : undefined,
      difficulty: normalizedDifficulty,
      search: typeof search === 'string' ? search.trim() : undefined,
      limit: parsedLimit,
      offset: parsedOffset,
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
    const quiz = await quizService.updateQuiz(req.params.quizId, req.body, req.user.uid);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function publishQuiz(req, res, next) {
  try {
    const quiz = await quizService.publishQuiz(req.params.quizId, req.user.uid);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function unpublishQuiz(req, res, next) {
  try {
    const quiz = await quizService.unpublishQuiz(req.params.quizId, req.user.uid);
    res.status(200).json({ quiz });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuiz(req, res, next) {
  try {
    await quizService.deleteQuiz(req.params.quizId, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}