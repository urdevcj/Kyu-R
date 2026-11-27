
import { getAuth } from 'firebase-admin/auth';
import app from '../config/firebase.js';

const auth = getAuth(app);

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Missing or invalid authorization header.',
    });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = await auth.verifyIdToken(token);

    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired token.',
    });
  }
}
