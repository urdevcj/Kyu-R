import * as roomService        from '../services/room.service.js';
import * as matchmakingService from '../services/matchmaking.service.js';

export async function createRoom(req, res, next) {
  try {
    const room = await roomService.createRoom(
      req.user.uid,
      req.userRoles,
      req.body
    );
    res.status(201).json({ room });
  } catch (error) {
    next(error);
  }
}

export async function getRoomState(req, res, next) {
  try {
    const room = await roomService.getRoomState(req.params.roomCode);
    res.status(200).json({ room });
  } catch (error) {
    next(error);
  }
}

export async function closeRoom(req, res, next) {
  try {
    await roomService.closeRoom(
      req.params.roomCode,
      req.user.uid,
      req.userRoles
    );
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function quickJoin(req, res, next) {
  try {
    const room = await matchmakingService.quickJoin(req.user.uid);
    res.status(200).json({ room });
  } catch (error) {
    next(error);
  }
}