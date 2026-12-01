import { useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { useAuthStore } from "../store";
import { getMyRoles, getMyProfile } from "../services/user.service";
import { completePendingRegistration } from "../services/auth.service";

const GOOGLE_PHOTO_REFRESH_COOLDOWN_MS = 5 * 60 * 1000;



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
    let lastGooglePhotoRefreshAt = 0;
    let refreshInFlight = false;

    const refreshGooglePhoto = async () => {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser || refreshInFlight) return;
      if (Date.now() - lastGooglePhotoRefreshAt < GOOGLE_PHOTO_REFRESH_COOLDOWN_MS) return;
      if (!firebaseUser.providerData?.some((provider) => provider.providerId === "google.com")) return;

      lastGooglePhotoRefreshAt = Date.now();
      refreshInFlight = true;

      try {
        await firebaseUser.reload();
        if (auth.currentUser?.uid !== firebaseUser.uid) return;

        const googleProvider = firebaseUser.providerData?.find(
          (provider) => provider.providerId === "google.com"
        );
        useAuthStore.getState().setGooglePhotoUrl(googleProvider?.photoURL ?? null);
      } catch (error) {
        console.warn("[auth] Could not refresh the Google profile photo:", error?.message ?? error);
      } finally {
        refreshInFlight = false;
      }
    };

    const handleFocus = () => {
      if (document.visibilityState === "visible") refreshGooglePhoto();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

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
      } catch (error) {
        if (currentGeneration !== generation) return;
        console.error("[auth] Could not refresh the Firebase identity:", error?.message ?? error);
        clear();
        await signOut(auth).catch(() => {});
        return;
      }

      if (currentGeneration !== generation || auth.currentUser?.uid !== firebaseUser.uid) return;

      let userRoles = [];
      try {
        const result = await getMyRoles(token);
        userRoles = result?.roles ?? [];
      } catch (error) {
        console.error("[auth] Could not load account roles:", error?.message ?? error);
      }

      try {
        await completePendingRegistration(firebaseUser, token);
      } catch (error) {
        console.error("Could not finish the verified account profile setup:", error);
      }

      let databaseProfile = null;
      try {
        const result = await getMyProfile(token);
        databaseProfile = result?.user ?? result ?? null;
      } catch (error) {
        console.error("[auth] Could not load the canonical database profile:", error?.message ?? error);
      }

      const googleProvider = firebaseUser.providerData?.find(
        (provider) => provider.providerId === "google.com"
      );
      const googlePhotoUrl = googleProvider?.photoURL ?? null;

      if (currentGeneration === generation && auth.currentUser?.uid === firebaseUser.uid) {
        hydrate(firebaseUser, userRoles, token, databaseProfile, googlePhotoUrl);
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
