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
    const roomCode = req.params.roomCode;
    const room = await roomService.getRoomState(roomCode);
    const isMember = Boolean(room.players?.[req.user.uid]);
    const isHost = room.ownerId === req.user.uid || room.hostId === req.user.uid;

    if (!room.isPublic && !isMember && !isHost) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    const roomPreview = {
      id: roomCode,
      code: roomCode,
      mode: room.mode,
      isPublic: room.isPublic,
      status: room.status,
      playerLimit: room.playerLimit,
      playerCount: Object.keys(room.players ?? {}).length,
      hostId: room.hostId,
    };
    res.status(200).json({ room: roomPreview });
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

export async function listPublicRooms(req, res, next) {
  try {
    const subjectId = req.query.subjectId === undefined || req.query.subjectId === ''
      ? undefined
      : Number(req.query.subjectId);

    if (subjectId !== undefined && (!Number.isSafeInteger(subjectId) || subjectId <= 0)) {
      return res.status(400).json({ message: 'Subject filter must be a valid positive integer.' });
    }

    const rooms = await matchmakingService.listPublicRooms(req.user.uid, { subjectId });
    res.status(200).json({ rooms });
  } catch (error) {
    next(error);
  }
}

export async function quickJoin(req, res, next) {
  try {
    const subjectId = req.query.subjectId === undefined || req.query.subjectId === ''
      ? undefined
      : Number(req.query.subjectId);

    if (subjectId !== undefined && (!Number.isSafeInteger(subjectId) || subjectId <= 0)) {
      return res.status(400).json({ message: 'Subject filter must be a valid positive integer.' });
    }

    const room = await matchmakingService.quickJoin(req.user.uid, { subjectId });
    res.status(200).json({
      room: {
        id: room.roomCode,
        roomCode: room.roomCode,
        quizTitle: room.quizTitle,
        playerCount: Object.keys(room.players ?? {}).length,
        playerLimit: room.playerLimit,
        gameMode: room.mode,
      },
    });
  } catch (error) {
    next(error);
  }
}