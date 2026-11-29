import { useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { useAuthStore } from "../store";
import { getMyRoles } from "../services/user.service";
import { completePendingRegistration } from "../services/auth.service";
import { ensureDeviceSession } from "../services/deviceSession.service";

export function useAuth() {
  const {
    user,
    roles,
    highestRole,
    loading,
    initialized,
    hydrate,
    clear,
    isAuthenticated,
    hasRole,
    isAdmin,
  } = useAuthStore();

  useEffect(() => {
    let generation = 0;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentGeneration = ++generation;
      if (!firebaseUser) {
        clear();
        return;
      }

      let token;
      try {
        await firebaseUser.reload();
        token = await firebaseUser.getIdToken(true);
        await ensureDeviceSession();
      } catch (error) {
        if (currentGeneration !== generation) return;
        console.error("[auth] Device session could not be established:", error?.message ?? error);
        clear();
        await signOut(auth).catch(() => {});
        return;
      }

      if (currentGeneration !== generation || auth.currentUser?.uid !== firebaseUser.uid) return;

      try {
        const { roles: userRoles } = await getMyRoles(token);
        try {
          await completePendingRegistration(firebaseUser, token);
        } catch (error) {
          console.error("Could not finish the verified account profile setup:", error);
        }
        if (currentGeneration === generation && auth.currentUser?.uid === firebaseUser.uid) {
          hydrate(firebaseUser, userRoles, token);
        }
      } catch (error) {
        if (currentGeneration !== generation || auth.currentUser?.uid !== firebaseUser.uid) return;
        console.error("[auth] Could not load account roles:", error?.message ?? error);
        hydrate(firebaseUser, [], token);
      }
    });

    return () => {
      generation += 1;
      unsubscribe();
    };
  }, []);

  return {
    user,
    roles,
    highestRole,
    loading,
    initialized,
    isAuthenticated: isAuthenticated(),
    hasRole,
    isAdmin: isAdmin(),
  };
}
