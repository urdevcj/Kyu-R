import { getAuth } from 'firebase-admin/auth';
import app from '../config/firebase.js';

const auth = getAuth(app);

export async function authenticate(req, res, next) {
  const authHeader = req.get('authorization');
  const match = typeof authHeader === 'string'
    ? authHeader.trim().match(/^Bearer\s+(\S+)$/i)
    : null;

  if (!match) {
    console.warn('[auth] Missing or malformed bearer authorization header.', {
      method: req.method,
      path: req.path,
      hasAuthorizationHeader: Boolean(authHeader),
    });

    return res.status(401).json({
      message: 'Missing or invalid authorization header.',
    });
  }

  try {
    const decoded = await auth.verifyIdToken(match[1], true);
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
