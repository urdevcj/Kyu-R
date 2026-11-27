import { Router }             from 'express';
import * as subjectController from '../controllers/subject.controller.js';
import { authenticate }       from '../middleware/authenticate.js';
import { authorize }          from '../middleware/authorize.js';
import { validateBody }       from '../middleware/validateBody.js';
import { Roles }              from '../utils/roles.js';
import {
  createSubjectSchema,
  updateSubjectSchema,
} from '../validators/subject.schema.js';

const router = Router();

router.get(
  '/',
  authenticate,
  subjectController.getAllSubjects
);

router.get(
  '/active',
  authenticate,
  subjectController.getActiveSubjects
);

router.post(
  '/',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  validateBody(createSubjectSchema),
  subjectController.createSubject
);

router.patch(
  '/:subjectId',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  validateBody(updateSubjectSchema),
  subjectController.updateSubject
);

router.post(
  '/:subjectId/deactivate',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  subjectController.deactivateSubject
);

router.delete(
  '/:subjectId',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  subjectController.deleteSubject
);

export default router;