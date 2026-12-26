import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";
import { KyuIcon } from "../icons";

const PAGE_CONTEXT = [
  { matches: (path) => path === ROUTES.DASHBOARD, title: "Home" },
  { matches: (path) => path === ROUTES.LIBRARY, title: "Quiz Library" },
  { matches: (path) => path.startsWith("/library/"), title: "Quiz Details" },
  { matches: (path) => path === ROUTES.CREATE, title: "Create" },
  { matches: (path) => path.startsWith("/create/"), title: "Edit Quiz" },
  { matches: (path) => path === ROUTES.PERFORMANCE, title: "Progress" },
  { matches: (path) => path === ROUTES.LEADERBOARD, title: "Global Leaderboard" },
  { matches: (path) => path === ROUTES.ANNOUNCEMENTS, title: "Announcements" },
  { matches: (path) => path === ROUTES.NOTIFICATIONS, title: "Notifications" },
  { matches: (path) => path === ROUTES.PROFILE_SETTINGS, title: "Settings" },
  { matches: (path) => path === ROUTES.PROFILE_HISTORY, title: "Quiz History" },
  { matches: (path) => path === ROUTES.PROFILE, title: "Account" },
  { matches: (path) => path === ROUTES.ADMIN || path.startsWith("/admin/"), title: "Administration" },
  { matches: (path) => path === ROUTES.ROOM_CREATE, title: "Create a Room" },
  { matches: (path) => path.startsWith("/room/") && path.endsWith("/lobby"), title: "Room Lobby" },
  { matches: (path) => path.startsWith("/room/") && path.endsWith("/results"), title: "Room Results" },
  { matches: (path) => path.startsWith("/review/"), title: "Quiz Review" },
  { matches: (path) => path.startsWith("/solo/"), title: "Solo Practice" },
];

export default function TopBar({
  onToggleSidebar,
  isMobileSidebarOpen = false,
  menuButtonRef,
  unreadCount = 0,
}) {
  const router = useRouter();
  const pathname = router.pathname;
  const lastNonSettingsRoute = useRef(router.pathname !== ROUTES.PROFILE_SETTINGS ? router.asPath : ROUTES.DASHBOARD);

  useEffect(() => {
    const handleRouteChange = (url) => {
      const nextPath = url.split("?")[0].split("#")[0];
      if (nextPath !== ROUTES.PROFILE_SETTINGS) lastNonSettingsRoute.current = url;
    };
    router.events.on("routeChangeComplete", handleRouteChange);
    return () => router.events.off("routeChangeComplete", handleRouteChange);
  }, [router.events]);

  const page = PAGE_CONTEXT.find(({ matches }) => matches(pathname)) ?? { title: "Kyu-R" };
  const toggleLabel = isMobileSidebarOpen ? "Close navigation" : "Open navigation";

  return (
    <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--kyu-border)] bg-[var(--kyu-card)]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-[120rem] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-[clamp(1rem,2.5vw,2.5rem)] md:h-16 md:min-h-16 md:py-0">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleSidebar}
          aria-label={toggleLabel}
          aria-controls="kyu-r-sidebar"
          aria-expanded={isMobileSidebarOpen}
          title={toggleLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] text-[var(--kyu-ink)] transition-[color,background-color,border-color,transform] duration-150 hover:border-[var(--kyu-purple)]/30 hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 md:hidden motion-reduce:transition-none"
        >
          {isMobileSidebarOpen ? <KyuIcon name="close" className="h-5 w-5" /> : <KyuIcon name="menu" className="h-5 w-5" />}
        </button>

        <div key={pathname} className="kyu-topbar-context min-w-0 flex-1">
          <h1
            title={page.title}
            className="break-words font-display text-lg font-extrabold leading-tight tracking-[-0.025em] text-[var(--kyu-ink)] sm:text-xl md:text-2xl"
          >
            {page.title}
          </h1>
        </div>

        <nav className="ml-auto flex shrink-0 items-center gap-1" aria-label="Quick actions">
          <TopBarLink
            href={ROUTES.NOTIFICATIONS}
            label="Notifications"
            active={pathname === ROUTES.NOTIFICATIONS}
            unreadCount={unreadCount}
          >
            <span className="relative inline-flex">
              <KyuIcon name="bell" className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full border-2 border-[var(--kyu-card)] bg-[var(--kyu-error)] px-1 text-[0.625rem] font-extrabold leading-none text-white tabular-nums" aria-hidden="true">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </span>
          </TopBarLink>
          <TopBarLink
            href={pathname === ROUTES.PROFILE_SETTINGS ? lastNonSettingsRoute.current : ROUTES.PROFILE_SETTINGS}
            label="Settings"
            active={pathname === ROUTES.PROFILE_SETTINGS}
          >
            <KyuIcon name="settings" className="h-5 w-5" />
          </TopBarLink>
        </nav>
      </div>
    </header>
  );
}

function TopBarLink({ href, label, active, children, className, unreadCount = 0 }) {
  return (
    <Link
      href={href}
      aria-label={label === "Notifications" && unreadCount > 0 ? `${label}, ${unreadCount} unread` : label}
      title={label === "Notifications" && unreadCount > 0 ? `${label} (${unreadCount > 99 ? "99+" : unreadCount} unread)` : label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.96]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 motion-reduce:transition-none",
        className,
        active
          ? "border-[var(--kyu-purple)]/15 bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"
          : "text-[var(--kyu-muted)] hover:border-[var(--kyu-border)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]"
      )}
    >
      {children}
    </Link>
  );
}
