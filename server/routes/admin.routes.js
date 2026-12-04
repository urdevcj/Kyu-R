import { Router }           from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate }     from '../middleware/authenticate.js';
import { authorize }        from '../middleware/authorize.js';
import { validateBody }     from '../middleware/validateBody.js';
import { Roles }            from '../utils/roles.js';
import * as announcementController from '../controllers/announcement.controller.js';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from '../validators/announcement.schema.js';
import {
  updateRoomCapsSchema,
  updateRoomQuestionMinimumSchema,
  updateScheduledAccessSchema,
  updateFinalDefenseModeSchema,
  grantRoleSchema,
  revokeRoleSchema,
} from '../validators/admin.schema.js';
import {
  assignPanelistSchema,
  revokePanelistSchema,
} from '../validators/panelist.schema.js';

const router = Router();

const requireAdmin = [
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER),
];

const requireDeveloper = [
  authenticate,
  authorize(Roles.DEVELOPER),
];

router.get(
  '/announcements',
  ...requireAdmin,
  announcementController.getAllAnnouncements
);

router.post(
  '/announcements',
  ...requireAdmin,
  validateBody(createAnnouncementSchema),
  announcementController.createAnnouncement
);

router.patch(
  '/announcements/:announcementId',
  ...requireAdmin,
  validateBody(updateAnnouncementSchema),
  announcementController.updateAnnouncement
);

router.delete(
  '/announcements/:announcementId',
  ...requireAdmin,
  announcementController.deleteAnnouncement
);

router.get(
  '/rooms/active-count',
  ...requireAdmin,
  adminController.getActiveRoomCount
);

router.get(
  '/settings/lan-server',
  ...requireAdmin,
  adminController.getLanServerConfig
);

router.patch(
  '/settings/lan-server',
  ...requireDeveloper,
  adminController.updateLanServerConfig
);

router.get(
  '/settings',
  ...requireAdmin,
  adminController.getSettings
);

router.get(
  '/settings/scheduled-access',
  ...requireAdmin,
  adminController.getScheduledAccess
);

router.get(
  '/settings/final-defense-mode',
  ...requireAdmin,
  adminController.getFinalDefenseMode
);

router.patch(
  '/settings/room-question-minimum',
  ...requireDeveloper,
  validateBody(updateRoomQuestionMinimumSchema),
  adminController.updateRoomQuestionMinimum
);

router.patch(
  '/settings/room-caps',
  ...requireDeveloper,
  validateBody(updateRoomCapsSchema),
  adminController.updateRoomCaps
);

router.patch(
  '/settings/scheduled-access',
  ...requireDeveloper,
  validateBody(updateScheduledAccessSchema),
  adminController.updateScheduledAccess
);

router.patch(
  '/settings/final-defense-mode',
  ...requireDeveloper,
  validateBody(updateFinalDefenseModeSchema),
  adminController.toggleFinalDefenseMode
);

router.get(
  '/users/:userId/history',
  ...requireDeveloper,
  adminController.getUserGameHistory
);

router.delete(
  '/sessions/:sessionId',
  ...requireDeveloper,
  adminController.deleteCompletedGameSession
);

router.delete(
  '/users/:userId/history',
  ...requireDeveloper,
  adminController.deleteUserGameHistory
);

router.delete(
  '/users/:userId',
  ...requireDeveloper,
  adminController.deleteUserAccount
);

router.get(
  '/users/:userId/roles',
  ...requireAdmin,
  adminController.getUserRoles
);

router.post(
  '/users/roles/grant',
  ...requireDeveloper,
  validateBody(grantRoleSchema),
  adminController.grantRole
);

router.post(
  '/users/roles/revoke',
  ...requireDeveloper,
  validateBody(revokeRoleSchema),
  adminController.revokeRole
);

router.get(
  '/panelists',
  ...requireAdmin,
  adminController.getPanelists
);

router.post(
  '/panelists/assign',
  ...requireDeveloper,
  validateBody(assignPanelistSchema),
  adminController.assignPanelist
);

router.post(
  '/panelists/revoke',
  ...requireDeveloper,
  validateBody(revokePanelistSchema),
  adminController.revokePanelist
);

router.get(
  '/allowlist',
  ...requireAdmin,
  adminController.getAllowlist
);

router.post(
  '/allowlist/add',
  ...requireDeveloper,
  adminController.addToAllowlist
);

router.post(
  '/allowlist/remove',
  ...requireDeveloper,
  adminController.removeFromAllowlist
);

export default router;