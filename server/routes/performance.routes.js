import { Router }                from 'express';
import * as performanceController from '../controllers/performance.controller.js';
import { authenticate }           from '../middleware/authenticate.js';
import { authorize }              from '../middleware/authorize.js';
import { Roles }                  from '../utils/roles.js';

const router = Router();

router.get(
  '/me',
  authenticate,
  performanceController.getOwnPerformance
);

router.get(
  '/me/weak-subjects',
  authenticate,
  performanceController.getWeakSubjects
);

router.get(
  '/all',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  performanceController.getAllPerformanceRecords
);

export default router;