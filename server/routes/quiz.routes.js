import { Router }          from 'express';
import * as quizController from '../controllers/quiz.controller.js';
import { authenticate }    from '../middleware/authenticate.js';
import { authorize }       from '../middleware/authorize.js';
import { validateBody }    from '../middleware/validateBody.js';
import { quizOwnership }   from '../middleware/quizOwnership.js';
import { Roles }           from '../utils/roles.js';
import {
  createQuizSchema,
  updateQuizSchema,
} from '../validators/quiz.schema.js';

const router = Router();

// Static paths MUST come before /:quizId — otherwise Express treats
// "mine", "validate", etc. as a quizId and hits the wrong handler.

router.get(
  '/mine',
  authenticate,
  quizController.getOwnQuizzes
);

router.get(
  '/',
  authenticate,
  quizController.getPublishedQuizzes
);

router.get(
  '/:quizId',
  authenticate,
  quizController.getQuizById
);

router.post(
  '/',
  authenticate,
  validateBody(createQuizSchema),
  quizController.createQuiz
);

router.patch(
  '/:quizId',
  authenticate,
  quizOwnership,
  validateBody(updateQuizSchema),
  quizController.updateQuiz
);

router.post(
  '/:quizId/publish',
  authenticate,
  quizOwnership,
  quizController.publishQuiz
);

router.post(
  '/:quizId/unpublish',
  authenticate,
  quizOwnership,
  quizController.unpublishQuiz
);

router.delete(
  '/:quizId',
  authenticate,
  quizOwnership,
  quizController.deleteQuiz
);

export default router;