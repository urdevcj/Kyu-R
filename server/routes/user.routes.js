import { Router }          from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate }    from '../middleware/authenticate.js';
import { validateBody }    from '../middleware/validateBody.js';
import {
  updateProfileSchema,
  changeUsernameSchema,
} from '../validators/user.schema.js';

const router = Router();

// Static /me/* routes must come before /:userId to avoid collisions.

router.get('/me/history', authenticate, userController.getQuizHistory);
router.get('/me/saved-quizzes', authenticate, userController.getSavedQuizzes);
router.post('/me/saved-quizzes/:quizId', authenticate, userController.saveQuiz);
router.delete('/me/saved-quizzes/:quizId', authenticate, userController.unsaveQuiz);
router.get('/me/saved-quizzes/:quizId/check', authenticate, userController.checkQuizSaved);

router.get(
  '/me/roles',
  authenticate,
  userController.getOwnRoles
);

router.get(
  '/me',
  authenticate,
  userController.getOwnProfile
);

router.patch(
  '/me',
  authenticate,
  validateBody(updateProfileSchema),
  userController.updateProfile
);

router.patch(
  '/me/username',
  authenticate,
  validateBody(changeUsernameSchema),
  userController.changeUsername
);

// Search must come before /:userId — "search" would otherwise be
// treated as a userId param and hit the profile lookup.
router.get(
  '/search',
  authenticate,
  userController.searchUsers
);

router.get(
  '/:userId',
  authenticate,
  userController.getPublicProfile
);

export default router;