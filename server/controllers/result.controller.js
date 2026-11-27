import * as resultRepository from '../repositories/result.repository.js';

export async function getResultsBySession(req, res, next) {
  try {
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