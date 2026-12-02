import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider, getAppCheck } from "firebase/app-check";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

let appCheck = null;
const enterpriseSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY;
const recaptchaV3SiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;
const appCheckProvider = enterpriseSiteKey
  ? new ReCaptchaEnterpriseProvider(enterpriseSiteKey)
  : recaptchaV3SiteKey
    ? new ReCaptchaV3Provider(recaptchaV3SiteKey)
    : null;

if (typeof window !== "undefined" && appCheckProvider) {
  try {
    appCheck = getAppCheck(app);
  } catch {
    try {
      appCheck = initializeAppCheck(app, {
        provider: appCheckProvider,
        isTokenAutoRefreshEnabled: true,
      });
    } catch (error) {
      console.error("[security] Firebase App Check could not be initialized.", error);
    }
  }
}

export { appCheck };
export default app;
