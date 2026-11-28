import { useEffect } from "react";
import { useRouter } from "next/router";
import AuthLayoutComponent from "../components/layout/AuthLayout";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export default function AuthLayout({ children }) {
  const router = useRouter();
  const { initialized, loading, user } = useAuthStore();

  useEffect(() => {
    if (!initialized || loading) return;
    if (user) router.replace(ROUTES.DASHBOARD);
  }, [initialized, loading, user]);

  if (!initialized || loading) return null;

  if (user) return null;

  return <AuthLayoutComponent>{children}</AuthLayoutComponent>;
}