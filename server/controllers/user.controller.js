import * as profileService from '../services/profile.service.js';
import * as userService    from '../services/user.service.js';
import * as authService    from '../services/auth.service.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getOwnProfile(req, res, next) {
  try {
    await authService.ensureUserProfile(req.user);
    const user = await userService.getProfile(req.user.uid);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getOwnRoles(req, res, next) {
  try {
    const { roles } = await authService.getUserWithRoles(req.user.uid, req.user);
    res.status(200).json({ roles });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await userService.updateProfile(req.user.uid, req.body);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function changeUsername(req, res, next) {
  try {
    const user = await userService.changeUsername(req.user.uid, req.body.username);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q ?? '').trim();
    if (!q) return res.status(200).json({ users: [] });
    if (q.length > 100) {
      throw new AppError('Search query cannot exceed 100 characters.', 422);
    }

    const users = await userService.searchUsers(q);
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

export async function getPublicProfile(req, res, next) {
  try {
    const user = await userService.getUserPublicProfile(req.params.userId);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

// Kept for backwards compatibility — was exported but only called
// internally. Routes use getOwnProfile / getPublicProfile instead.
export async function getProfile(req, res, next) {
  try {
    const user = await userService.getProfile(req.params.userId);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}
export async function getQuizHistory(req, res, next) {
  try {
    const history = await profileService.getHistory(req.user.uid, req.query);
    res.status(200).json({ history });
  } catch (error) { next(error); }
}

export async function getSavedQuizzes(req, res, next) {
  try {
    const quizzes = await profileService.getSavedQuizzes(req.user.uid, req.query);
    res.status(200).json({ quizzes });
  } catch (error) { next(error); }
}

export async function saveQuiz(req, res, next) {
  try {
    const saved = await profileService.saveQuiz(req.user.uid, req.params.quizId);
    res.status(201).json({ saved });
  } catch (error) { next(error); }
}

export async function unsaveQuiz(req, res, next) {
  try {
    await profileService.unsaveQuiz(req.user.uid, req.params.quizId);
    res.status(204).send();
  } catch (error) { next(error); }
}

export async function checkQuizSaved(req, res, next) {
  try {
    const result = await profileService.checkQuizSaved(req.user.uid, req.params.quizId);
    res.status(200).json(result);
  } catch (error) { next(error); }
}
