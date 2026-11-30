import { Router }                 from 'express';
import * as performanceController from '../controllers/performance.controller.js';
import { authenticate }           from '../middleware/authenticate.js';
import { authorize }              from '../middleware/authorize.js';
import { Roles }                  from '../utils/roles.js';

const router = Router();

// All /me/* sub-routes before /me itself, and before any wildcard.

router.get(
  '/leaderboard',
  authenticate,
  performanceController.getGlobalLeaderboard
);

router.get(
  '/me/subjects',
  authenticate,
  performanceController.getSubjectAccuracy
);

router.get(
  '/me/trend',
  authenticate,
  performanceController.getImprovementTrend
);

router.get(
  '/me/weak-topics',
  authenticate,
  performanceController.getWeakTopics
);

router.get(
  '/me/insights',
  authenticate,
  performanceController.getInsights
);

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

router.get(
  '/research',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  performanceController.getResearchSummary
);

router.get(
  '/users/:userId',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
  performanceController.getUserPerformance
);

export default router;