import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import { useAuthStore } from "../store";
import { getMyRoles } from "../services/user.service";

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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        clear();
        return;
      }

      try {
        const token = await firebaseUser.getIdToken();
        const { roles: userRoles } = await getMyRoles(token);
        hydrate(firebaseUser, userRoles, token);
      } catch {
        // If role fetch fails, hydrate with an empty role array so the
        // user is not stuck on a loading screen. Role repair runs on next login.
        hydrate(firebaseUser, [], null);
      }
    });

    return () => unsubscribe();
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