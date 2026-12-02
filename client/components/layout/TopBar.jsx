import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";
import SettingsGearIcon from "../ui/SettingsGearIcon";

const PAGE_CONTEXT = [
  { matches: (path) => path === ROUTES.DASHBOARD, title: "Dashboard" },
  { matches: (path) => path === ROUTES.LIBRARY, title: "Quiz Library" },
  { matches: (path) => path.startsWith("/library/"), title: "Quiz Details" },
  { matches: (path) => path === ROUTES.CREATE, title: "Create" },
  { matches: (path) => path.startsWith("/create/"), title: "Edit Quiz" },
  { matches: (path) => path === ROUTES.PERFORMANCE, title: "Performance" },
  { matches: (path) => path === ROUTES.LEADERBOARD, title: "Global Leaderboard" },
  { matches: (path) => path === ROUTES.ANNOUNCEMENTS, title: "Announcements" },
  { matches: (path) => path === ROUTES.NOTIFICATIONS, title: "Notifications" },
  { matches: (path) => path === ROUTES.PROFILE_SETTINGS, title: "Settings" },
  { matches: (path) => path === ROUTES.PROFILE_HISTORY, title: "Quiz History" },
  { matches: (path) => path === ROUTES.PROFILE, title: "My Profile" },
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
  const page = PAGE_CONTEXT.find(({ matches }) => matches(pathname)) ?? {
    title: "Kyu-R",
  };
  const toggleLabel = isMobileSidebarOpen ? "Close navigation" : "Open navigation";

  return (
    <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex min-h-16 max-w-[120rem] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-[clamp(1rem,2.5vw,2.5rem)] md:h-16 md:min-h-16 md:py-0">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleSidebar}
          aria-label={toggleLabel}
          aria-controls="kyu-r-sidebar"
          aria-expanded={isMobileSidebarOpen}
          title={toggleLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-[var(--color-text-muted)] transition-[color,background-color,border-color,transform] duration-200 hover:border-[var(--color-border)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] active:scale-[0.96] active:bg-[var(--color-brand-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] md:hidden"
        >
          {isMobileSidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>


        <div key={pathname} className="kyu-topbar-context min-w-0 flex-1">
          <h1
            title={page.title}
            className="break-words font-display text-lg font-bold leading-tight tracking-[-0.025em] text-[var(--color-text)] sm:text-xl md:text-2xl"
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
              <BellIcon />
              {unreadCount > 0 && <span className="absolute -right-2 -top-2 inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full border-2 border-[var(--color-bg)] bg-[var(--md-sys-color-error)] px-1 text-[0.625rem] font-bold leading-none text-[var(--md-sys-color-on-error)] tabular-nums" aria-hidden="true">{unreadCount > 99 ? "99+" : unreadCount}</span>}
            </span>
          </TopBarLink>
          <TopBarLink
            href={pathname === ROUTES.PROFILE_SETTINGS ? lastNonSettingsRoute.current : ROUTES.PROFILE_SETTINGS}
            label="Settings"
            active={pathname === ROUTES.PROFILE_SETTINGS}
          >
            <SettingsGearIcon className="h-6 w-6" strokeWidth={1.8} />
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
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-[color,background-color,transform] duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]",
        className,
        active
          ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
          : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
      )}
    >
      {children}
    </Link>
  );
}

function MenuIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}


