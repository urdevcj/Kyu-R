import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export function useRoleGuard(requiredRole) {
  const router = useRouter();
  const { initialized, loading, user, highestRole, isAdmin } = useAuthStore();

  useEffect(() => {
    if (!initialized || loading) return;

    if (!user) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    if (requiredRole === "admin" && !isAdmin()) {
      router.replace(ROUTES.DASHBOARD);
      return;
    }

    if (
      requiredRole &&
      requiredRole !== "admin" &&
      highestRole !== requiredRole
    ) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [initialized, loading, user, highestRole, requiredRole]);

  const isReady = initialized && !loading && !!user;

  return { isReady };
}