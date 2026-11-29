import { Router }          from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate, allowUnclaimedDeviceSession } from '../middleware/authenticate.js';
import { validateBody }    from '../middleware/validateBody.js';
import { authLimiter }     from '../middleware/rateLimiter.js';
import {
  registerSchema,
} from '../validators/auth.schema.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  allowUnclaimedDeviceSession,
  authenticate,
  validateBody(registerSchema),
  authController.register
);

router.post('/session/claim', allowUnclaimedDeviceSession, authenticate, authController.claimSession);
router.post('/session/respond', allowUnclaimedDeviceSession, authenticate, authController.respondToSessionRequest);
router.get('/session/requests/:requestId', allowUnclaimedDeviceSession, authenticate, authController.getSessionRequestStatus);
router.delete('/session', authenticate, authController.releaseSession);

router.get(
  '/me',
  authenticate,
  authController.getMe
);

router.delete(
  '/me',
  authLimiter,
  authenticate,
  authController.deleteAccount
);

export default router;
