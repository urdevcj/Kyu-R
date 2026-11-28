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

      let token;

      try {
        token = await firebaseUser.getIdToken();
      } catch {
        hydrate(firebaseUser, [], null);
        return;
      }

      try {
        const { roles: userRoles } = await getMyRoles(token);
        hydrate(firebaseUser, userRoles, token);
      } catch {
        hydrate(firebaseUser, [], token);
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
