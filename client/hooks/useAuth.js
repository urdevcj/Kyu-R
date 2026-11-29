import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import { useAuthStore } from "../store";
import { getMyRoles } from "../services/user.service";
import { completePendingRegistration } from "../services/auth.service";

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
        await firebaseUser.reload();
        token = await firebaseUser.getIdToken(true);
      } catch {
        hydrate(firebaseUser, [], null);
        return;
      }

      try {
        const { roles: userRoles } = await getMyRoles(token);
        try {
          await completePendingRegistration(firebaseUser, token);
        } catch (error) {
          console.error("Could not finish the verified account profile setup:", error);
        }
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
