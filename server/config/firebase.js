
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Validate the service account configuration at startup.
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (!serviceAccountJson) {
  throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON environment variable.');
}

let serviceAccount;

try {
  serviceAccount = JSON.parse(serviceAccountJson);
} catch {
  throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT_JSON format.');
}

const app = getApps()[0] ?? initializeApp({
  credential: cert(serviceAccount),
});

export { app, getAuth };
export default app;