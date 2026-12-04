import { getAppCheck } from 'firebase-admin/app-check';
import firebaseApp from '../config/firebase.js';

const appCheck = getAppCheck(firebaseApp);

export async function verifyAppCheck(req, res, next) {
  if (process.env.ENFORCE_FIREBASE_APP_CHECK !== 'true') return next();
  if (!req.path.startsWith('/api/')) return next();
  if (req.path === '/api/lan/results/server') return next();

  const token = req.get('X-Firebase-AppCheck');
  if (!token) {
    return res.status(401).json({
      code: 'APP_CHECK_REQUIRED',
      message: 'This request could not be verified. Refresh the app and try again.',
    });
  }

  try {
    await appCheck.verifyToken(token);
    return next();
  } catch (error) {
    console.warn('[security] Firebase App Check verification failed.', {
      method: req.method,
      path: req.path,
      code: error?.code ?? 'unknown',
    });
    return res.status(401).json({
      code: 'APP_CHECK_INVALID',
      message: 'This app session could not be verified. Refresh the app and try again.',
    });
  }
}
