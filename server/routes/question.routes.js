import { Router }              from 'express';
import * as questionController from '../controllers/question.controller.js';
import { authenticate }        from '../middleware/authenticate.js';
import { validateBody }        from '../middleware/validateBody.js';
import { quizOwnership }       from '../middleware/quizOwnership.js';
import {
  createQuestionSchema,
  updateQuestionSchema,
} from '../validators/question.schema.js';

// Mounted at /api/quizzes/:quizId/questions via quiz.routes.js
// mergeParams: true lets us read :quizId from the parent router.
const router = Router({ mergeParams: true });

router.get(
  '/',
  authenticate,
  questionController.getQuestionsByQuizId
);

router.post(
  '/',
  authenticate,
  quizOwnership,
  validateBody(createQuestionSchema),
  questionController.createQuestion
);

router.get(
  '/:questionId',
  authenticate,
  questionController.getQuestionById
);

router.patch(
  '/:questionId',
  authenticate,
  quizOwnership,
  validateBody(updateQuestionSchema),
  questionController.updateQuestion
);

router.delete(
  '/:questionId',
  authenticate,
  quizOwnership,
  questionController.deleteQuestion
);

export default router;