import { Router }          from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate }    from '../middleware/authenticate.js';
import { validateBody }    from '../middleware/validateBody.js';
import {
  updateProfileSchema,
} from '../validators/user.schema.js';

const router = Router();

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
  validateBody(updateProfileSchema),
  userController.changeUsername
);

router.get(
  '/:userId',
  authenticate,
  userController.getPublicProfile
);

export default router;