import { Router } from 'express';
import * as announcementController from '../controllers/announcement.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { Roles } from '../utils/roles.js';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize(Roles.STUDENT, Roles.TEACHER, Roles.DEVELOPER, Roles.RESEARCHER),
  announcementController.getPublishedAnnouncements
);

export default router;
