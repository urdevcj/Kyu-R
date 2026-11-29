import { Router } from 'express';
import * as announcementController from '../controllers/announcement.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validateBody.js';
import { Roles } from '../utils/roles.js';
import { createAnnouncementCommentSchema } from '../validators/announcement.schema.js';

const router = Router();
const requireAnnouncementUser = [
  authenticate,
  authorize(Roles.STUDENT, Roles.TEACHER, Roles.DEVELOPER, Roles.RESEARCHER),
];

router.get(
  '/',
  ...requireAnnouncementUser,
  announcementController.getPublishedAnnouncements
);

router.post(
  '/:announcementId/heart',
  ...requireAnnouncementUser,
  announcementController.toggleHeart
);

router.get(
  '/:announcementId/comments',
  ...requireAnnouncementUser,
  announcementController.getComments
);

router.post(
  '/:announcementId/comments',
  ...requireAnnouncementUser,
  validateBody(createAnnouncementCommentSchema),
  announcementController.addComment
);

router.post(
  '/:announcementId/comments/:commentId/heart',
  ...requireAnnouncementUser,
  announcementController.toggleCommentHeart
);

router.delete(
  '/:announcementId/comments/:commentId',
  ...requireAnnouncementUser,
  announcementController.deleteComment
);

export default router;
