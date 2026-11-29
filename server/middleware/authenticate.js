import { getAuth } from 'firebase-admin/auth';
import app from '../config/firebase.js';
import { isDeviceSessionActive } from '../repositories/deviceSession.repository.js';

const auth = getAuth(app);

function getBearerToken(req) {
  const authHeader = req.get('authorization');
  const match = typeof authHeader === 'string'
    ? authHeader.trim().match(/^Bearer\\s+(\\S+)$/i)
    : null;

  return match?.[1] ?? null;
}

export function allowUnclaimedDeviceSession(req, res, next) {
  req.allowUnclaimedDeviceSession = true;
  next();
}

export async function identifyRateLimitUser(req, res, next) {
  const token = getBearerToken(req);
  if (!token) return next();

  try {
    const decoded = await auth.verifyIdToken(token, true);
    req.user = decoded;
    req.rateLimitUserId = decoded.uid;
  } catch {
    // Protected routes still reject invalid tokens in authenticate().
  }
  return next();
}

async function verifyIdentity(req, res) {
  if (req.user?.uid) return req.user;

  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ code: 'AUTH_REQUIRED', message: 'Missing or invalid authorization header.' });
    return null;
  }

  try {
    const decoded = await auth.verifyIdToken(token, true);
    if (decoded.email && decoded.email_verified !== true) {
      res.status(403).json({ code: 'EMAIL_NOT_VERIFIED', message: 'Please verify your email address before using Kyu-R.' });
      return null;
    }
    req.user = decoded;
    return decoded;
  } catch (error) {
    console.warn('[auth] Firebase ID token verification failed.', {
      method: req.method,
      path: req.path,
      code: error?.code ?? 'unknown',
    });
    res.status(401).json({ code: 'INVALID_TOKEN', message: 'Invalid or expired token.' });
    return null;
  }
}

export async function authenticate(req, res, next) {
  try {
    const decoded = await verifyIdentity(req, res);
    if (!decoded) return;

    if (decoded.email && decoded.email_verified !== true) {
      return res.status(403).json({
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email address before using Kyu-R.',
      });
    }

    if (!req.allowUnclaimedDeviceSession) {
      const deviceId = String(req.get('x-device-id') ?? '').trim();
      if (!deviceId || !(await isDeviceSessionActive(decoded.uid, deviceId))) {
        return res.status(401).json({
          code: 'SESSION_REPLACED',
          message: 'This device no longer owns the active Kyu-R session. Please sign in again.',
        });
      }
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return next(error);
  }
}
