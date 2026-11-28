import { Router }            from 'express';
import * as resultController from '../controllers/result.controller.js';
import { authenticate }      from '../middleware/authenticate.js';
import { soloModeGuard }     from '../middleware/soloModeGuard.js';

const router = Router();

router.get('/room/:roomCode', authenticate, resultController.getResultsByRoom);

router.get(
  '/session/:sessionId',
  authenticate,
  resultController.getResultsBySession
);

router.get(
  '/me',
  authenticate,
  resultController.getResultsByUser
);

export default router;