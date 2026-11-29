import { getAuth } from 'firebase-admin/auth';
import app from '../config/firebase.js';

const auth = getAuth(app);

function getBearerToken(req) {
  const authHeader = req.get('authorization');
  const match = typeof authHeader === 'string'
    ? authHeader.trim().match(/^Bearer\s+(\S+)$/i)
    : null;

  return match?.[1] ?? null;
}

export async function identifyRateLimitUser(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return next();
  }

  try {
    const decoded = await auth.verifyIdToken(token, true);
    req.user = decoded;
    req.rateLimitUserId = decoded.uid;
  } catch {
    // Invalid tokens continue as anonymous here. Protected routes still
    // reject them through authenticate(), while public routes use IP limits.
  }

  return next();
}

export async function authenticate(req, res, next) {
  if (req.user?.uid) {
    if (req.user.email && req.user.email_verified !== true) {
      return res.status(403).json({
        message: 'Please verify your email address before using Kyu-R.',
      });
    }

    return next();
  }

  const token = getBearerToken(req);

  if (!token) {
    console.warn('[auth] Missing or malformed bearer authorization header.', {
      method: req.method,
      path: req.path,
      hasAuthorizationHeader: Boolean(req.get('authorization')),
    });

    return res.status(401).json({
      message: 'Missing or invalid authorization header.',
    });
  }

  try {
    const decoded = await auth.verifyIdToken(token, true);
    if (decoded.email && decoded.email_verified !== true) {
      return res.status(403).json({
        message: 'Please verify your email address before using Kyu-R.',
      });
    }
    req.user = decoded;
    return next();
  } catch (error) {
    console.warn('[auth] Firebase ID token verification failed.', {
      method: req.method,
      path: req.path,
      code: error?.code ?? 'unknown',
    });

    return res.status(401).json({
      message: 'Invalid or expired token.',
    });
  }
}
