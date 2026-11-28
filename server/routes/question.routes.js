import { Router } from 'express';
import * as questionController from '../controllers/question.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';
import { quizOwnership } from '../middleware/quizOwnership.js';
import { quizReadAccess } from '../middleware/quizReadAccess.js';
import {
  createQuestionSchema,
  updateQuestionSchema,
  reorderQuestionsSchema,
} from '../validators/question.schema.js';

const router = Router({ mergeParams: true });

router.get(
  '/',
  authenticate,
  quizReadAccess,
  questionController.getQuestionsByQuizId
);

router.post(
  '/',
  authenticate,
  quizOwnership,
  validateBody(createQuestionSchema),
  questionController.createQuestion
);

router.patch(
  '/reorder',
  authenticate,
  quizOwnership,
  validateBody(reorderQuestionsSchema),
  questionController.reorderQuestions
);

router.get(
  '/:questionId',
  authenticate,
  quizReadAccess,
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
