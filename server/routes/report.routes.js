import { Router }           from 'express';
import * as reportController from '../controllers/report.controller.js';
import { authenticate }     from '../middleware/authenticate.js';
import { authorize }        from '../middleware/authorize.js';
import { validateBody }     from '../middleware/validateBody.js';
import { Roles }            from '../utils/roles.js';
import {
  createReportSchema,
  updateReportStatusSchema,
} from '../validators/report.schema.js';

const router = Router();

const requireAdmin = [
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
];

router.post(
  '/',
  authenticate,
  authorize(Roles.STUDENT, Roles.TEACHER, Roles.DEVELOPER, Roles.RESEARCHER),
  validateBody(createReportSchema),
  reportController.submitReport
);

router.get(
  '/me',
  authenticate,
  reportController.getOwnReports
);

router.get(
  '/',
  ...requireAdmin,
  reportController.getReportsByStatus
);

router.get(
  '/:reportId',
  ...requireAdmin,
  reportController.getReportById
);

router.patch(
  '/:reportId/status',
  ...requireAdmin,
  validateBody(updateReportStatusSchema),
  reportController.updateReportStatus
);

export default router;