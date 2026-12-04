import { Router } from 'express';
import * as lanController from '../controllers/lan.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { finalDefenseGuard } from '../middleware/finalDefenseGuard.js';
import { scheduledAccess } from '../middleware/scheduledAccess.js';
import { Roles } from '../utils/roles.js';

const router = Router();
const multiplayerRoles = [Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT];

router.post('/quiz-packages', authenticate, authorize(...multiplayerRoles), finalDefenseGuard, scheduledAccess('multiplayer'), lanController.issueQuizPackage);
router.get('/mobile/bootstrap', authenticate, authorize(...multiplayerRoles), lanController.getMobileBootstrap);
router.post('/mobile/quiz-packages', authenticate, authorize(...multiplayerRoles), finalDefenseGuard, scheduledAccess('multiplayer'), lanController.issueMobileQuizPackage);
router.post('/mobile/verify-join-ticket', authenticate, authorize(...multiplayerRoles), finalDefenseGuard, scheduledAccess('multiplayer'), lanController.verifyMobileJoinTicket);
router.post('/mobile/verify-quiz-package', authenticate, authorize(...multiplayerRoles), finalDefenseGuard, scheduledAccess('multiplayer'), lanController.verifyMobileQuizPackage);
router.post('/mobile/rooms/close', authenticate, authorize(...multiplayerRoles), lanController.closeMobileRoom);
router.get('/config', lanController.getServerConfig);
router.post('/rooms/register', authenticate, lanController.registerRoom);
router.post('/join-tickets', authenticate, authorize(...multiplayerRoles), finalDefenseGuard, scheduledAccess('multiplayer'), lanController.issueJoinTicket);
router.get('/results/:roomCode', authenticate, lanController.getResults);
router.post('/results/server', lanController.ingestServerResults);
router.post('/results', authenticate, lanController.ingestResults);

export default router;
