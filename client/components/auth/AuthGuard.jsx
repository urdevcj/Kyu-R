import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";
import { isAdmin } from "@/utils/roles";
import { PageSpinner } from "@/components/ui/Spinner";

// Guards a page by auth state and optional role requirement.
// Wraps the page's children — renders nothing until resolution is complete.
export default function AuthGuard({ children, requireAdmin = false }) {
  const router = useRouter();
  const { user, highestRole, loading } = useAuthStore();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace({
        pathname: ROUTES.LOGIN,
        query: { next: router.asPath },
      });
      return;
    }

    if (requireAdmin && !isAdmin(highestRole)) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [user, highestRole, loading, requireAdmin, router]);

  if (loading) return <PageSpinner />;

  // Render nothing while redirect is in flight.
  if (!user) return null;
  if (requireAdmin && !isAdmin(highestRole)) return null;

  return children;
}