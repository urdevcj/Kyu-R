import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import { useAuthStore } from "../store";
import { getMyAuthProfile } from "../services/auth.service";

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const roles = useAuthStore((state) => state.roles);
  const highestRole = useAuthStore((state) => state.highestRole);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);
  const hydrate = useAuthStore((state) => state.hydrate);
  const clear = useAuthStore((state) => state.clear);
  const hasRole = useAuthStore((state) => state.hasRole);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  useEffect(() => {
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentRequest = ++requestId;

      if (!firebaseUser) {
        clear();
        return;
      }

      try {
        const token = await firebaseUser.getIdToken();
        if (currentRequest !== requestId) return;

        const response = await getMyAuthProfile();
        if (currentRequest !== requestId) return;

        const profile = response?.user;
        if (!profile) {
          throw new Error("The authenticated user profile was not returned by the server.");
        }

        hydrate(firebaseUser, Array.isArray(profile.roles) ? profile.roles : [], token);
      } catch (error) {
        if (currentRequest !== requestId) return;

        console.error("Failed to initialize the Kyu-R user profile:", error);
        const token = await firebaseUser.getIdToken().catch(() => null);
        if (currentRequest !== requestId) return;
        hydrate(firebaseUser, [], token);
      }
    });

    return () => {
      requestId++;
      unsubscribe();
    };
  }, [clear, hydrate]);

  return {
    user,
    roles,
    highestRole,
    loading,
    initialized,
    isAuthenticated: !!user,
    hasRole,
    isAdmin: isAdmin(),
  };
}
