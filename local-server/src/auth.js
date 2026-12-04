import { createRemoteJWKSet, jwtVerify } from 'jose';

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) throw new Error('FIREBASE_PROJECT_ID is required by the LAN server.');

const issuer = `https://securetoken.google.com/${projectId}`;
const jwks = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

export async function verifyFirebaseIdToken(token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 8192) {
    throw new Error('A valid Firebase ID token is required.');
  }

  const { payload } = await jwtVerify(token, jwks, {
    issuer,
    audience: projectId,
    algorithms: ['RS256'],
    clockTolerance: 5,
  });

  if (typeof payload.sub !== 'string' || payload.sub.length === 0 || payload.sub.length > 128) {
    throw new Error('The Firebase token has no valid user identity.');
  }
  if (payload.email && payload.email_verified !== true) {
    throw new Error('Please verify your email address before playing.');
  }

  return Object.freeze({
    userId: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : null,
    displayName: typeof payload.name === 'string' ? payload.name.slice(0, 80) : 'Player',
    picture: typeof payload.picture === 'string' ? payload.picture : null,
  });
}
