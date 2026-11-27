import { Router }              from 'express';
import * as questionController from '../controllers/question.controller.js';
import { authenticate }        from '../middleware/authenticate.js';
import { validateBody }        from '../middleware/validateBody.js';
import { quizOwnership }       from '../middleware/quizOwnership.js';
import {
  createQuestionSchema,
  updateQuestionSchema,
} from '../validators/question.schema.js';

const router = Router();

router.get(
  '/quiz/:quizId',
  authenticate,
  questionController.getQuestionsByQuizId
);

router.get(
  '/:questionId',
  authenticate,
  questionController.getQuestionById
);

router.post(
  '/',
  authenticate,
  validateBody(createQuestionSchema),
  quizOwnership,
  questionController.createQuestion
);

router.patch(
  '/:questionId',
  authenticate,
  validateBody(updateQuestionSchema),
  questionController.updateQuestion
);

router.delete(
  '/:questionId',
  authenticate,
  questionController.deleteQuestion
);

export default router;