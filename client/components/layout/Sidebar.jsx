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

const ADMIN_ITEMS = [{ label: "Admin", href: ROUTES.ADMIN, icon: ShieldIcon }];

export default function Sidebar({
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
          title={isCollapsed ? label : undefined}
          onClick={onNavigate}
          className={cn(
            "relative flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
            isCollapsed ? "xl:justify-center xl:px-0" : "",
            active
              ? "bg-[var(--color-brand-light)] text-[var(--color-brand)] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-brand-gradient"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
          )}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span className={cn("min-w-0 truncate", isCollapsed && "xl:hidden")}>{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <aside
      id="kyu-r-sidebar"
      aria-label="Main navigation"
      aria-hidden={!isMobileOpen && undefined}
      className={cn(
        "fixed inset-y-0 left-0 z-[60] flex w-[min(18rem,calc(100vw-3rem))] flex-col border-r border-[var(--color-border)] bg-[var(--color-bg)] transition-[transform,width] duration-200 ease-out xl:translate-x-0 xl:shadow-none",
        isMobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full",
        isCollapsed ? "xl:w-[4.75rem]" : "xl:w-[var(--sidebar-width)]"
      )}
    >
      <div className={cn(
        "flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5",
        isCollapsed && "xl:justify-center xl:px-2"
      )}>
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          aria-label="Kyu-R dashboard"
          className="flex min-w-0 items-center gap-3 text-[var(--color-text)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white">K</span>
          <span className={cn("truncate text-base font-semibold tracking-tight", isCollapsed && "xl:hidden")}>Kyu-R</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] xl:hidden"
        >
          <CloseIcon />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5" aria-label="Main">
        <p className={cn("mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]", isCollapsed && "xl:hidden")}>
          Workspace
        </p>
        <ul className="space-y-1">{NAV_ITEMS.map(renderNavItem)}</ul>

        {isAdmin() && (
          <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <p className={cn("mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]", isCollapsed && "xl:hidden")}>
              Administration
            </p>
            <ul className="space-y-1">{ADMIN_ITEMS.map(renderNavItem)}</ul>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-[var(--color-border)] p-3">
        <Link
          href={ROUTES.PROFILE}
          onClick={onNavigate}
          aria-label={user?.displayName ? `Profile: ${user.displayName}` : "Profile"}
          className={cn(
            "flex min-h-12 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]",
            isCollapsed && "xl:justify-center xl:px-0"
          )}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-muted)] text-sm font-semibold text-[var(--color-text-muted)]">
            {user?.displayName?.[0]?.toUpperCase() ?? "?"}
          </span>
          <span className={cn("min-w-0 flex-1 truncate text-sm font-medium text-[var(--color-text)]", isCollapsed && "xl:hidden")}>
            {user?.displayName ?? "Player"}
          </span>
          <span className={cn("text-xs text-[var(--color-text-subtle)]", isCollapsed && "xl:hidden")}>Profile</span>
        </Link>
      </div>
    </aside>
  );
}

function HomeIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>;
}

function BookIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 4.5v17M8 6h8M8 10h8" /></svg>;
}

function PlusIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}

function ChartIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19V9m8 10V4m8 15v-7" /><path d="M2 19h20" /></svg>;
}

function UserIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>;
}

function ShieldIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>;
}

function CloseIcon() {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}
