import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { Roles } from '../utils/roles.js';

const router = Router();
const requireNotificationUser = [
  authenticate,
  authorize(Roles.STUDENT, Roles.TEACHER, Roles.DEVELOPER, Roles.RESEARCHER),
];

router.get('/', ...requireNotificationUser, notificationController.getNotifications);
router.post('/read-all', ...requireNotificationUser, notificationController.markAllNotificationsRead);
router.post('/:notificationId/read', ...requireNotificationUser, notificationController.markNotificationRead);

export default router;
