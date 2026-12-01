import { Router }          from 'express';
import * as roomController from '../controllers/room.controller.js';
import { authenticate }    from '../middleware/authenticate.js';
import { authorize }       from '../middleware/authorize.js';
import { validateBody }    from '../middleware/validateBody.js';
import { finalDefenseGuard } from '../middleware/finalDefenseGuard.js';
import { scheduledAccess }   from '../middleware/scheduledAccess.js';
import { Roles }             from '../utils/roles.js';
import { createRoomSchema }  from '../validators/room.schema.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT),
  finalDefenseGuard,
  scheduledAccess('multiplayer'),
  validateBody(createRoomSchema),
  roomController.createRoom
);

router.get(
  '/public',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT),
  finalDefenseGuard,
  scheduledAccess('multiplayer'),
  roomController.listPublicRooms
);

router.get(
  '/quick-join',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT),
  finalDefenseGuard,
  scheduledAccess('multiplayer'),
  roomController.quickJoin
);

router.get(
  '/:roomCode',
  authenticate,
  roomController.getRoomState
);

router.delete(
  '/:roomCode',
  authenticate,
  authorize(Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT),
  roomController.closeRoom
);

export default router;