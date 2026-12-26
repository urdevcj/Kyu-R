import { useEffect, useRef } from "react";
import { KyuIcon } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/router";
import AdminNavigation from "../components/layout/AdminLayout";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";
import { canAccessAdminRoute } from "../utils/adminAccess";
import Avatar from "../components/ui/Avatar";
import BrandMark from "../components/ui/BrandMark";
import Button from "../components/ui/Button";

const ADMIN_CONTEXT = [
  [ROUTES.ADMIN, "Overview", "Your platform at a glance"],
  [ROUTES.ADMIN_ANNOUNCEMENTS, "Announcements", "Publish and manage platform updates"],
  [ROUTES.ADMIN_USERS, "Users", "Manage roles and access"],
  [ROUTES.ADMIN_SUBJECTS, "Subjects", "Organize quiz categories"],
  [ROUTES.ADMIN_LANGUAGES, "Languages", "Manage supported languages"],
  [ROUTES.ADMIN_SETTINGS, "Settings", "Configure platform behavior"],
  [ROUTES.ADMIN_REPORTS, "Reports", "Review community reports"],
  [ROUTES.ADMIN_RESEARCH, "Research", "Explore participant insights"],
  [ROUTES.ADMIN_RESEARCHERS, "My Researcher Profile", "Edit your own public researcher profile"],
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);
  const role = useAuthStore((state) => state.highestRole);
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);
  const loading = useAuthStore((state) => state.loading);
  const previousRouteRef = useRef(null);

  useEffect(() => {
    const rememberPreviousRoute = () => {
      previousRouteRef.current = router.asPath;
    };

    router.events.on("routeChangeStart", rememberPreviousRoute);
    return () => router.events.off("routeChangeStart", rememberPreviousRoute);
  }, [router]);

  useEffect(() => {
    if (!router.isReady || !initialized || loading) return;

    if (!user) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    if (!canAccessAdminRoute(role, router.pathname)) {
      const previousRoute = previousRouteRef.current;
      const previousPathname = previousRoute?.split("?")[0];
      const previousRouteIsAllowed =
        previousPathname &&
        (!previousPathname.startsWith("/admin") || canAccessAdminRoute(role, previousPathname));
      const canReturnToPreviousRoute =
        previousRoute &&
        previousRoute !== router.asPath &&
        previousRouteIsAllowed;

      router.replace(canReturnToPreviousRoute ? previousRoute : ROUTES.DASHBOARD);
    }
  }, [router, initialized, loading, user, role]);
  const context = ADMIN_CONTEXT.find(([href]) => href === ROUTES.ADMIN ? router.pathname === href : router.pathname === href || router.pathname.startsWith(href + "/")) ?? ["", "Admin workspace", "Manage Kyu-R platform operations"];
  const displayName = profile?.displayName || "Administrator";
  if (!router.isReady || !initialized || loading || !user || !canAccessAdminRoute(role, router.pathname)) return null;

  return (
    <div className="admin-workspace min-h-screen min-w-0 bg-[var(--kyu-page)] text-[var(--kyu-ink)]">
      <a href="#admin-content" className="sr-only z-[var(--z-toast)] rounded-lg bg-[var(--kyu-card)] px-4 py-3 font-semibold text-[var(--kyu-ink)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">Skip to admin content</a>
      <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--kyu-border)] bg-[var(--kyu-card)]">
        <div className="mx-auto flex h-16 min-h-16 w-full max-w-[120rem] items-center gap-3 px-[clamp(1rem,2.5vw,2.5rem)] py-2 md:gap-4">
          <Link href={ROUTES.ADMIN} aria-label="Kyu-R administration overview" className="flex min-w-0 shrink-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2">
            <BrandMark className="size-9" />
            <span className="hidden min-w-0 sm:block">
              <span className="block font-display text-base font-extrabold tracking-tight text-[var(--kyu-purple)]">Kyu-R</span>
              <span className="block text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[var(--kyu-muted)]">Admin workspace</span>
            </span>
          </Link>

          <span aria-hidden="true" className="hidden h-8 w-px bg-[var(--kyu-border)] sm:block" />


          <div key={router.pathname} className="min-w-0 flex-1 self-center text-left md:flex-none md:flex-1">
            <p className="truncate font-display text-lg font-extrabold leading-tight tracking-tight text-[var(--kyu-ink)] sm:text-xl lg:text-2xl">{context[1]}</p>
            <p className="mt-0.5 hidden text-xs text-[var(--kyu-muted)] sm:block md:hidden">{context[2]}</p>
          </div>

          <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2">
            <div className="hidden min-w-0 text-right md:block">
              <p className="max-w-40 truncate text-xs font-semibold text-[var(--kyu-ink)]">{displayName}</p>
              <p className="text-[0.6875rem] text-[var(--kyu-muted)]">{role || "Administrator"}</p>
            </div>
            <Avatar src={profile?.avatarUrl} name={displayName} size="md" isCurrentUser className="size-10" />
            <Link href={ROUTES.DASHBOARD}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<KyuIcon name="externalLink" className="size-[1.125rem]" />}
                className="min-h-11 border-[var(--kyu-purple)]/20 bg-[var(--kyu-purple-soft)] px-3 text-xs text-[var(--kyu-purple)] shadow-none hover:enabled:border-[var(--kyu-purple)]/40 hover:enabled:bg-[var(--kyu-purple)]/10 hover:enabled:text-[var(--kyu-purple)] hover:enabled:shadow-none active:enabled:translate-y-0 active:enabled:shadow-none sm:text-sm"
              >
                <span className="hidden sm:inline">Back to app</span>
                <span className="sm:hidden">App</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[120rem] min-w-0 px-[clamp(1rem,3vw,2.5rem)] pb-[clamp(2rem,5vw,3.5rem)] pt-[clamp(1.25rem,3vw,2rem)]">
        <AdminNavigation>{children}</AdminNavigation>
      </main>
    </div>
  );
}
