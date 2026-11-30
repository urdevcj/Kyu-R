import * as resultRepository from '../repositories/result.repository.js';
import { resolveAvatarFallbacks } from '../services/avatarFallback.service.js';

export async function getResultsBySession(req, res, next) {
  try {
    const isParticipant = await resultRepository.isSessionParticipant(
      req.params.sessionId,
      req.user.uid
    );

    if (!isParticipant) {
      return res.status(404).json({ message: 'Results not found for this session.' });
    }

    const results = await resultRepository.findResultsBySessionId(
      req.params.sessionId
    );
    res.status(200).json({ results });
  } catch (error) {
    next(error);
  }
}

export async function getResultsByUser(req, res, next) {
  try {
    const results = await resultRepository.findResultsByUserId(req.user.uid);
    res.status(200).json({ results });
  } catch (error) {
    next(error);
  }
}

export async function getResultsByRoom(req, res, next) {
  try {
    const result = await resultRepository.findResultSummaryByRoomCode(req.params.roomCode, req.user.uid);
    if (!result) return res.status(404).json({ message: 'Results not found for this room.' });
    res.status(200).json({ result });
  } catch (error) { next(error); }
}
