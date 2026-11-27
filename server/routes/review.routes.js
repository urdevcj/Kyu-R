import { Router }            from 'express';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate }      from '../middleware/authenticate.js';

const router = Router();

router.get(
  '/:sessionId',
  authenticate,
  reviewController.getSmartReview
);

export default router;