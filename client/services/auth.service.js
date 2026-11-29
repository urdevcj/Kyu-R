import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  reload,
} from "firebase/auth";
import { auth } from "../config/firebase";
import api from "./api";
import { ensureDeviceSession, isTerminalDeviceSessionError } from "./deviceSession.service";

const PENDING_REGISTRATION_KEY = "kyu-r-pending-registration-v1";

export async function registerWithEmail(email, password, displayName, username) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  if (typeof window !== "undefined") {
    window.localStorage.setItem(PENDING_REGISTRATION_KEY, JSON.stringify({
      email: String(credential.user.email ?? email).trim().toLowerCase(),
      displayName,
      username,
    }));
  }

  try {
    await sendEmailVerification(credential.user);
  } finally {
    await signOut(auth);
  }

  return {
    verificationRequired: true,
    email: credential.user.email ?? email,
  };
}

async function requireVerifiedEmail(user) {
  await reload(user);
  if (user.email && !user.emailVerified) {
    try {
      await sendEmailVerification(user);
    } catch {
      // Verification may already be rate-limited; the existing link remains valid.
    }
    await signOut(auth);
    throw new Error("Please verify your email address. We sent a verification link if another email can be sent.");
  }
  await user.getIdToken(true);
  try {
    await ensureDeviceSession();
  } catch (error) {
    if (isTerminalDeviceSessionError(error)) {
      await signOut(auth);
    }
    throw error;
  }
}

export async function completePendingRegistration(user, token) {
  if (typeof window === "undefined") return false;
  const raw = window.localStorage.getItem(PENDING_REGISTRATION_KEY);
  if (!raw) return false;

  let pending;
  try {
    pending = JSON.parse(raw);
  } catch {
    window.localStorage.removeItem(PENDING_REGISTRATION_KEY);
    return false;
  }

  const email = String(user?.email ?? "").trim().toLowerCase();
  if (!email || pending.email !== email) return false;

  await api.patch("/users/me", { displayName: pending.displayName }, token);
  try {
    await api.patch("/users/me/username", { username: pending.username }, token);
  } catch (error) {
    if (error?.status === 409) {
      window.localStorage.removeItem(PENDING_REGISTRATION_KEY);
      return false;
    }
    throw error;
  }

  window.localStorage.removeItem(PENDING_REGISTRATION_KEY);
  return true;
}

export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  await requireVerifiedEmail(credential.user);
  return credential.user;
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  await requireVerifiedEmail(credential.user);
  return credential.user;
}

export async function logout() {
  try {
    await api.delete("/auth/session");
  } catch (error) {
    if (error?.code !== "SESSION_REPLACED" && error?.status !== 401) throw error;
  }
  await signOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function register({ email, password, displayName, username }) {
  return registerWithEmail(email, password, displayName, username);
}
