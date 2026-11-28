import { useEffect } from "react";
import { useRouter } from "next/router";
import AuthLayoutComponent from "../components/layout/AuthLayout";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export default function AuthLayout({ children }) {
  const router = useRouter();
  const initialized = useAuthStore((state) => state.initialized);
  const loading = useAuthStore((state) => state.loading);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!router.isReady || !initialized || loading || !user) return;
    router.replace(ROUTES.DASHBOARD);
  }, [router, router.isReady, initialized, loading, user]);

  if (!initialized || loading || user) return null;

  return <AuthLayoutComponent>{children}</AuthLayoutComponent>;
}
