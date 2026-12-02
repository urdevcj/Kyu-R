import { Router }          from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate }    from '../middleware/authenticate.js';
import { validateBody }    from '../middleware/validateBody.js';
import {
  registerSchema,
} from '../validators/auth.schema.js';

const router = Router();

router.post(
  '/register',
  authenticate,
  validateBody(registerSchema),
  authController.register
);

router.get(
  '/me',
  authenticate,
  authController.getMe
);

router.delete(
  '/me',
  authenticate,
  authController.deleteAccount
);

export default router;
