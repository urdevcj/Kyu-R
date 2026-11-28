import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser,
} from "firebase/auth";
import { auth } from "../config/firebase";
import api from "./api";

export async function register({ email, password, displayName, username }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  try {
    await updateProfile(credential.user, { displayName });
    await api.post("/auth/register", {
      email: credential.user.email,
      displayName,
      username,
    });
    return credential.user;
  } catch (error) {
    await deleteUser(credential.user).catch((cleanupError) => {
      console.error("Failed to roll back incomplete Firebase registration:", cleanupError);
    });
    throw error;
  }
}

export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function logout() {
  await signOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function getMyAuthProfile() {
  return api.get("/auth/me");
}
