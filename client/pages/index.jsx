import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export default function HomePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);

  useEffect(() => {
    if (!router.isReady || loading || !initialized) return;
    router.replace(user ? ROUTES.DASHBOARD : ROUTES.LOGIN);
  }, [router.isReady, router, loading, initialized, user]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface-variant)]">
      <p className="text-sm">Loading Kyu-R...</p>
    </main>
  );
}
