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
  replaceRoleSchema,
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

const requireAnnouncementAdmin = [
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER),
];

router.get(
  '/announcements',
  ...requireAnnouncementAdmin,
  announcementController.getAllAnnouncements
);

router.post(
  '/announcements',
  ...requireAnnouncementAdmin,
  validateBody(createAnnouncementSchema),
  announcementController.createAnnouncement
);

router.patch(
  '/announcements/:announcementId',
  ...requireAnnouncementAdmin,
  validateBody(updateAnnouncementSchema),
  announcementController.updateAnnouncement
);

router.delete(
  '/announcements/:announcementId',
  ...requireAnnouncementAdmin,
  announcementController.deleteAnnouncement
);

router.get(
  '/rooms/active-count',
  ...requireAdmin,
  adminController.getActiveRoomCount
);

router.get(
  '/settings/lan-server',
  ...requireDeveloper,
  adminController.getLanServerConfig
);

router.patch(
  '/settings/lan-server',
  ...requireDeveloper,
  adminController.updateLanServerConfig
);

router.get(
  '/settings',
  ...requireDeveloper,
  adminController.getSettings
);

router.get(
  '/settings/scheduled-access',
  ...requireDeveloper,
  adminController.getScheduledAccess
);

router.get(
  '/settings/final-defense-mode',
  ...requireDeveloper,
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
  '/users/search',
  ...requireDeveloper,
  adminController.searchUsers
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
  ...requireDeveloper,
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

router.post(
  '/users/roles/replace',
  ...requireDeveloper,
  validateBody(replaceRoleSchema),
  adminController.replaceRole
);

router.get(
  '/panelists',
  ...requireDeveloper,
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
  ...requireDeveloper,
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