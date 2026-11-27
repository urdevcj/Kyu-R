import { Router }              from 'express';
import * as languageController from '../controllers/language.controller.js';
import { authenticate }        from '../middleware/authenticate.js';
import { authorize }           from '../middleware/authorize.js';
import { validateBody }        from '../middleware/validateBody.js';
import { Roles }               from '../utils/roles.js';
import {
  createLanguageSchema,
  updateLanguageSchema,
} from '../validators/language.schema.js';

const router = Router();

router.get(
  '/',
  authenticate,
  languageController.getAllLanguages
);

router.get(
  '/active',
  authenticate,
  languageController.getActiveLanguages
);

router.post(
  '/',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  validateBody(createLanguageSchema),
  languageController.createLanguage
);

router.patch(
  '/:languageId',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  validateBody(updateLanguageSchema),
  languageController.updateLanguage
);

router.post(
  '/:languageId/deactivate',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  languageController.deactivateLanguage
);

router.delete(
  '/:languageId',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  languageController.deleteLanguage
);

export default router;