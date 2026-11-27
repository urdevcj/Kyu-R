import { AppError } from './errorHandler.js';

export function soloModeGuard(req, res, next) {
  if (req.body?.isSolo === true) {
    return next(new AppError('Solo Mode results cannot be saved.', 403));
  }

  next();
}