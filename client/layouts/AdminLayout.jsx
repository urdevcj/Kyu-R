import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import AdminNavigation from "../components/layout/AdminLayout";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";
import { canAccessAdminRoute } from "../utils/adminAccess";
import Avatar from "../components/ui/Avatar";

const ADMIN_CONTEXT = [
  [ROUTES.ADMIN, "Overview", "Your platform at a glance"],
  [ROUTES.ADMIN_ANNOUNCEMENTS, "Announcements", "Publish and manage platform updates"],
  [ROUTES.ADMIN_USERS, "Users", "Manage roles and access"],
  [ROUTES.ADMIN_SUBJECTS, "Subjects", "Organize quiz categories"],
  [ROUTES.ADMIN_LANGUAGES, "Languages", "Manage supported languages"],
  [ROUTES.ADMIN_SETTINGS, "Settings", "Configure platform behavior"],
  [ROUTES.ADMIN_REPORTS, "Reports", "Review community reports"],
  [ROUTES.ADMIN_RESEARCH, "Research", "Explore participant insights"],
];

function AdminMark() {
  return <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[1.125rem] bg-[var(--md-sys-color-primary-container)] text-lg font-extrabold text-[var(--md-sys-color-on-primary-container)]">K</span>;
}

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
    <div className="admin-workspace min-h-screen min-w-0 bg-[var(--md-sys-color-background)] text-[var(--md-sys-color-on-background)]">
      <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 w-full max-w-[120rem] items-center gap-3 px-[clamp(1rem,3vw,2.5rem)]">
          <Link href={ROUTES.ADMIN} aria-label="Kyu-R administration overview" className="flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">
            <AdminMark />
            <span className="hidden min-w-0 sm:block">
              <span className="block font-display text-sm font-bold tracking-tight">Kyu-R</span>
              <span className="block text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">Admin workspace</span>
            </span>
          </Link>

          <span aria-hidden="true" className="hidden h-8 w-px bg-[var(--md-sys-color-outline-variant)] sm:block" />

          <div key={router.pathname} className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-base">{context[1]}</h1>
            <p className="mt-0.5 hidden truncate text-xs text-[var(--md-sys-color-on-surface-variant)] sm:block">{context[2]}</p>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div className="hidden min-w-0 text-right md:block">
              <p className="max-w-40 truncate text-xs font-semibold text-[var(--md-sys-color-on-surface)]">{displayName}</p>
              <p className="text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)]">{role || "Administrator"}</p>
            </div>
            <Avatar src={profile?.avatarUrl} name={displayName} size="md" isCurrentUser className="size-10" />
            <Link href={ROUTES.DASHBOARD} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-secondary-container)] px-4 text-xs font-semibold text-[var(--md-sys-color-on-secondary-container)] transition-colors hover:bg-[var(--md-sys-color-secondary)]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:text-sm">
              <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8"/><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>
              <span className="hidden sm:inline">Back to app</span>
              <span className="sm:hidden">App</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[120rem] min-w-0 px-[clamp(1rem,3vw,2.5rem)] pb-[clamp(2rem,5vw,3.5rem)] pt-[clamp(1.25rem,3vw,2rem)]">
        <AdminNavigation>{children}</AdminNavigation>
      </main>

      <footer className="border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
        <div className="mx-auto flex w-full max-w-[120rem] flex-col gap-1 px-[clamp(1rem,3vw,2.5rem)] py-5 text-xs text-[var(--md-sys-color-on-surface-variant)] sm:flex-row sm:items-center sm:justify-between">
          <span className="font-medium">Kyu-R Administration</span>
          <span>Platform management workspace</span>
        </div>
      </footer>
    </div>
  );
}
