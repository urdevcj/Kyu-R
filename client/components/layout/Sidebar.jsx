import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";
import BrandMark from "../ui/BrandMark";

const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: HomeIcon },
  { label: "Announcements", href: ROUTES.ANNOUNCEMENTS, icon: AnnouncementIcon },
  { label: "Library", href: ROUTES.LIBRARY, icon: BookIcon },
  { label: "Create", href: ROUTES.CREATE, icon: PlusIcon },
  { label: "Performance", href: ROUTES.PERFORMANCE, icon: ChartIcon },
  { label: "Leaderboard", href: ROUTES.LEADERBOARD, icon: TrophyIcon },
  { label: "Profile", href: ROUTES.PROFILE, icon: UserIcon },
  { label: "Settings", href: ROUTES.PROFILE_SETTINGS, icon: SettingsIcon },
];

const ADMIN_ITEMS = [
  { label: "Admin", href: ROUTES.ADMIN, icon: ShieldIcon },
];

export default function Sidebar({
  sidebarRef,
  isDesktopNav = false,
  isMobileOpen = false,
  onNavigate,
  onClose,
}) {
  const router = useRouter();
  const { isAdmin } = useAuthStore();

  const isActive = (href) => {
    if (href === ROUTES.DASHBOARD) return router.pathname === href;
    if (href === ROUTES.PROFILE) {
      return router.pathname === ROUTES.PROFILE || router.pathname === ROUTES.PROFILE_HISTORY;
    }
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  const renderNavItem = ({ label, href, icon: Icon }) => {
    const active = isActive(href);

    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          aria-label={label}
          onClick={onNavigate}
          className={cn(
            "kyu-sidebar-link group relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-[color,background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-current before:opacity-0 before:transition-opacity before:duration-200 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] md:hover:translate-x-0",
            active
              ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] before:opacity-100"
              : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
          )}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span className="min-w-0 truncate whitespace-nowrap">{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <aside
      ref={sidebarRef}
      id="kyu-r-sidebar"
      aria-label="Main navigation"
      aria-modal={!isDesktopNav && isMobileOpen ? "true" : undefined}
      role={!isDesktopNav && isMobileOpen ? "dialog" : undefined}
      aria-hidden={!isDesktopNav && !isMobileOpen}
      inert={!isDesktopNav && !isMobileOpen ? "" : undefined}
      tabIndex={-1}
      className={cn(
        "kyu-sidebar fixed z-[var(--z-modal)] flex w-[min(19rem,calc(100vw-1rem))] flex-col border border-[var(--color-border)] bg-[var(--color-bg)] pt-0 shadow-[0_24px_72px_-24px_rgba(0,0,0,0.38)] md:inset-y-0 md:left-0 md:z-[var(--z-sticky)] md:w-[var(--sidebar-width)] md:rounded-none md:border-y-0 md:border-l-0 md:border-r md:pt-0 md:shadow-none"
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4">
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          aria-label="Kyu-R dashboard"
          className="inline-flex shrink-0 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]"
        >
          <BrandMark className="size-10" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] md:hidden"
        >
          <CloseIcon />
        </button>
      </div>

      <nav className="kyu-scroll-container min-h-0 flex-1 touch-pan-y overscroll-y-none overflow-y-auto scrollbar-hide px-3 py-4" aria-label="Main">
        <ul className="space-y-1">{NAV_ITEMS.map(renderNavItem)}</ul>

        {isAdmin() && (
          <div className="mt-6 border-t border-[var(--color-border)] pt-5">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">
              Admin
            </p>
            <ul className="space-y-1">{ADMIN_ITEMS.map(renderNavItem)}</ul>
          </div>
        )}
      </nav>

    </aside>
  );
}

function AnnouncementIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 11 18-5v12L3 13v-2Z" />
      <path d="M6.5 14.1 8 20h4l-2.1-5.1M21 9v6" />
    </svg>
  );
}

function HomeIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6" />
    </svg>
  );
}

function BookIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function PlusIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function ChartIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
  );
}

function TrophyIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
    </svg>
  );
}

function UserIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );
}

function SettingsIcon({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="60 60 260 260"
      fill="none"
      stroke="currentColor"
      strokeWidth={22}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform="translate(190,190)">
        <path d="
          M 0 -130
          C 10 -130 18 -123 20 -113
          L 23 -98
          C 32 -95 41 -90 49 -84
          L 63 -89
          C 73 -92 84 -88 90 -79
          L 110 -45
          C 116 -36 114 -24 106 -18
          L 94 -9
          C 95 -6 96 0 96 0
          C 96 6 95 9 94 9
          L 106 18
          C 114 24 116 36 110 45
          L 90 79
          C 84 88 73 92 63 89
          L 49 84
          C 41 90 32 95 23 98
          L 20 113
          C 18 123 10 130 0 130
          C -10 130 -18 123 -20 113
          L -23 98
          C -32 95 -41 90 -49 84
          L -63 89
          C -73 92 -84 88 -90 79
          L -110 45
          C -116 36 -114 24 -106 18
          L -94 9
          C -95 6 -96 0 -96 0
          C -96 -6 -95 -9 -94 -9
          L -106 -18
          C -114 -24 -116 -36 -110 -45
          L -90 -79
          C -84 -88 -73 -92 -63 -89
          L -49 -84
          C -41 -90 -32 -95 -23 -98
          L -20 -113
          C -18 -123 -10 -130 0 -130
          Z
        "/>
        <circle cx="0" cy="0" r="52"/>
      </g>
    </svg>
  );
}
function ShieldIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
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
