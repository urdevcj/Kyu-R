import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: HomeIcon },
  { label: "Notifications", href: ROUTES.NOTIFICATIONS, icon: NotificationIcon },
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
  isCollapsed = false,
  isMobileOpen = false,
  onNavigate,
  onClose,
  onToggleSidebar,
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
          title={isDesktopNav && isCollapsed ? label : undefined}
          onClick={onNavigate}
          className={cn(
            "kyu-sidebar-link group relative flex items-center gap-3 min-h-12 rounded-full px-3 py-3 text-sm font-medium transition-[color,background-color,transform,box-shadow,gap] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] md:hover:translate-x-0",
            isCollapsed ? "md:justify-center md:gap-0 md:px-2.5" : "",
            active
              ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"
              : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
          )}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span
            aria-hidden={isDesktopNav && isCollapsed}
            className={cn(
              "min-w-0 overflow-hidden truncate whitespace-nowrap transition-[max-width,opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
              isCollapsed
                ? "md:max-w-0 md:-translate-x-1 md:opacity-0 md:pointer-events-none"
                : "md:max-w-[12rem] md:translate-x-0 md:opacity-100"
            )}
          >
            {label}
          </span>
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
        "kyu-sidebar fixed inset-y-0 left-0 z-[var(--z-modal)] flex w-[min(18rem,calc(100vw-3rem))] flex-col border-r border-[var(--color-border)] bg-[var(--color-bg)] pt-[env(safe-area-inset-top)] shadow-2xl transition-[transform,width] motion-reduce:transition-none md:z-[var(--z-sticky)] md:shadow-none md:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full",
        isCollapsed ? "md:w-[4.75rem]" : "md:w-[var(--sidebar-width)]"
      )}
    >
      <div className={cn(
        "flex h-16 shrink-0 items-center border-b border-[var(--color-border)] px-3",
        isCollapsed ? "md:justify-center" : "md:justify-between md:px-4"
      )}>
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isCollapsed ? "Expand navigation" : "Collapse navigation"}
          title={isCollapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!isCollapsed}
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] md:inline-flex"
        >
          <MenuIcon />
        </button>
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          aria-label="Kyu-R dashboard"
          className={cn(
            "flex min-w-0 overflow-hidden whitespace-nowrap font-display text-lg font-bold tracking-tight text-[var(--color-text)] transition-[max-width,opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none hover:text-[var(--color-brand)]",
            isCollapsed
              ? "md:max-w-0 md:-translate-x-1 md:opacity-0 md:pointer-events-none"
              : "md:max-w-[8rem] md:translate-x-0 md:opacity-100"
          )}
        >
          Kyu-R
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

      <nav className="min-h-0 flex-1 touch-pan-y overscroll-y-none overflow-y-auto scrollbar-hide px-3 py-4" aria-label="Main">
        <ul className="space-y-1">{NAV_ITEMS.map(renderNavItem)}</ul>

        {isAdmin() && (
          <div className={cn("mt-6 border-t border-[var(--color-border)] pt-5", isCollapsed && "md:mt-4 md:pt-4")}>
            <p
              aria-hidden={isDesktopNav && isCollapsed}
              className={cn(
                "mb-2 overflow-hidden whitespace-nowrap px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)] transition-[max-height,opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
                isCollapsed
                  ? "md:max-h-0 md:-translate-y-1 md:opacity-0 md:pointer-events-none"
                  : "md:max-h-8 md:translate-y-0 md:opacity-100"
              )}
            >
              Admin
            </p>
            <ul className="space-y-1">{ADMIN_ITEMS.map(renderNavItem)}</ul>
          </div>
        )}
      </nav>

    </aside>
  );
}

function NotificationIcon({ className }) {\n  return (\n    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">\n      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />\n      <path d="M10 21h4" />\n    </svg>\n  );\n}\n\nfunction HomeIcon({ className }) {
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
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.25 2.75h5.5l.65 2.5c.48.16.94.35 1.37.57l2.3-1.2 3.9 3.9-1.2 2.3c.22.43.41.89.57 1.37l2.5.65v5.5l-2.5.65c-.16.48-.35.94-.57 1.37l1.2 2.3-3.9 3.9-2.3-1.2c-.43.22-.89.41-1.37.57l-.65 2.5h-5.5l-.65-2.5a8.2 8.2 0 0 1-1.37-.57l-2.3 1.2-3.9-3.9 1.2-2.3a8.2 8.2 0 0 1-.57-1.37l-2.5-.65v-5.5l2.5-.65c.16-.48.35-.94.57-1.37l-1.2-2.3 3.9-3.9 2.3 1.2c.43-.22.89-.41 1.37-.57l.65-2.5Z" transform="translate(1.25 0) scale(.9)" />
      <path d="m12 8.5 3.03 1.75v3.5L12 15.5l-3.03-1.75v-3.5L12 8.5Z" />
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
