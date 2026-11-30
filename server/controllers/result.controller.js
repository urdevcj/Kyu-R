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
    const fallbacks = await resolveAvatarFallbacks(results.map((row) => row.users).filter(Boolean));
    const enrichedResults = results.map((row) => ({
      ...row,
      users: row.users ? {
        id: row.users.id,
        username: row.users.username,
        display_name: row.users.display_name,
        avatar_url: row.users.avatar_url,
        gravatarUrl: fallbacks.get(String(row.users.id))?.gravatarUrl ?? null,
        googlePhotoUrl: fallbacks.get(String(row.users.id))?.googlePhotoUrl ?? null,
      } : null,
    }));
    res.status(200).json({ results: enrichedResults });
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
    const fallbacks = await resolveAvatarFallbacks(result.rankings.map((row) => ({ id: row.userId, email: row.email })));
    const enrichedResult = {
      ...result,
      rankings: result.rankings.map((row) => ({
        userId: row.userId,
        username: row.username,
        displayName: row.displayName,
        avatarUrl: row.avatarUrl,
        gravatarUrl: fallbacks.get(String(row.userId))?.gravatarUrl ?? null,
        googlePhotoUrl: fallbacks.get(String(row.userId))?.googlePhotoUrl ?? null,
        score: row.score,
        correctCount: row.correctCount,
        incorrectCount: row.incorrectCount,
        rank: row.rank,
        finishedAt: row.finishedAt,
      })),
    };
    res.status(200).json({ result: enrichedResult });
  } catch (error) { next(error); }
}
