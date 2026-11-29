import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: HomeIcon },
  { label: "Library", href: ROUTES.LIBRARY, icon: BookIcon },
  { label: "Create", href: ROUTES.CREATE, icon: PlusIcon },
  { label: "Performance", href: ROUTES.PERFORMANCE, icon: ChartIcon },
  { label: "Profile", href: ROUTES.PROFILE, icon: UserIcon },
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
}) {
  const router = useRouter();
  const { isAdmin, user } = useAuthStore();

  const isActive = (href) =>
    href === ROUTES.DASHBOARD
      ? router.pathname === href
      : router.pathname === href || router.pathname.startsWith(`${href}/`);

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
            "group relative flex items-center gap-3 rounded-[var(--radius-btn)] px-3 py-3 text-sm font-medium transition-[color,background-color,transform,box-shadow] duration-200 ease-out hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] xl:hover:translate-x-0",
            isCollapsed ? "xl:justify-center xl:px-2.5" : "",
            active
              ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
          )}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span className={cn("min-w-0 truncate", isCollapsed && "xl:hidden")}>{label}</span>
          {active && isCollapsed && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1/2 hidden h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[var(--color-brand)] xl:block"
            />
          )}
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
        "fixed left-0 top-0 bottom-0 z-[var(--z-modal)] flex w-[min(18rem,calc(100vw-3rem))] flex-col border-r border-[var(--color-border)] bg-[var(--color-bg)] pt-[env(safe-area-inset-top)] shadow-2xl transition-[transform,width,top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] xl:top-16 xl:z-[var(--z-sticky)] xl:shadow-none xl:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full",
        isCollapsed ? "xl:w-[4.75rem]" : "xl:w-[var(--sidebar-width)]"
      )}
    >
      <div className={cn(
        "flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5 xl:hidden",
        isCollapsed && "xl:justify-center xl:px-2"
      )}>
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          aria-label="Kyu-R dashboard"
          className="flex min-w-0 items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[var(--color-text)] hover:text-[var(--color-brand)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-sm font-extrabold text-white">K</span>
          <span className={cn("truncate", isCollapsed && "xl:hidden")}>Kyu-R</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] xl:hidden"
        >
          <CloseIcon />
        </button>
      </div>

      <nav className="min-h-0 flex-1 touch-pan-y overscroll-contain overflow-y-auto px-3 py-4" aria-label="Main">
        <ul className="space-y-1">{NAV_ITEMS.map(renderNavItem)}</ul>

        {isAdmin() && (
          <div className={cn("mt-6 border-t border-[var(--color-border)] pt-5", isCollapsed && "xl:mt-4 xl:pt-4")}>
            <p className={cn(
              "mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]",
              isCollapsed && "xl:hidden"
            )}>
              Admin
            </p>
            <ul className="space-y-1">{ADMIN_ITEMS.map(renderNavItem)}</ul>
          </div>
        )}
      </nav>

      <div className={cn(
        "shrink-0 border-t border-[var(--color-border)] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        isCollapsed && "xl:px-2"
      )}>
        <div className={cn(
          "flex items-center gap-3 rounded-[var(--radius-btn)] px-2 py-2",
          isCollapsed && "xl:justify-center xl:px-0"
        )}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-light)] text-xs font-bold text-[var(--color-brand)] ring-1 ring-[var(--color-border)]">
            {user?.displayName?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className={cn("min-w-0 flex-1", isCollapsed && "xl:hidden")}>
            <p className="truncate text-sm font-medium text-[var(--color-text)]">
              {user?.displayName ?? "Player"}
            </p>
          </div>
        </div>
      </div>
    </aside>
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

function UserIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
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
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}
