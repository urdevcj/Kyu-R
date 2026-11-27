import admin from 'firebase-admin';

// Parsed at startup so a malformed env variable fails immediately
// rather than at the first token verification request.
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;