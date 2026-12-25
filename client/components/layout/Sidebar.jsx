import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";
import BrandMark from "../ui/BrandMark";
import { KyuIcon } from "../icons";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.DASHBOARD, icon: "home" },
  { label: "Library", href: ROUTES.LIBRARY, icon: "openBook" },
  { label: "Rooms", href: ROUTES.ROOM_CREATE, icon: "trophy" },
  { label: "Progress", href: ROUTES.PERFORMANCE, icon: "performance" },
  { label: "Account", href: ROUTES.PROFILE, icon: "user" },
  { label: "Create", href: ROUTES.CREATE, icon: "create" },
];

const COMMUNITY_ITEMS = [
  { label: "Announcements", href: ROUTES.ANNOUNCEMENTS, icon: "megaphone" },
  { label: "Leaderboard", href: ROUTES.LEADERBOARD, icon: "trophy" },
];

const ADMIN_ITEMS = [
  { label: "Admin", href: ROUTES.ADMIN, icon: "shield" },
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
      return [ROUTES.PROFILE, ROUTES.PROFILE_HISTORY, ROUTES.PROFILE_SETTINGS, ROUTES.PROFILE_SAVED].includes(router.pathname);
    }
    if (href === ROUTES.ROOM_CREATE) return router.pathname.startsWith("/room/");
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  const renderNavItem = ({ label, href, icon }) => {
    const active = isActive(href);

    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          aria-label={label}
          onClick={onNavigate}
          className={cn(
            "kyu-sidebar-link group relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-[color,background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-current before:opacity-0 before:transition-opacity before:duration-200 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-page)] md:hover:translate-x-0",
            active
              ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)] before:opacity-100"
              : "text-[var(--kyu-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]"
          )}
        >
          <KyuIcon name={icon} className="h-5 w-5 shrink-0" />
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
          className="inline-flex min-w-0 shrink-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]"
        >
          <BrandMark className="size-10 shrink-0" />
          <span className="truncate font-display text-lg font-extrabold tracking-tight text-[var(--kyu-purple)]">Kyu-R</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] md:hidden"
        >
          <KyuIcon name="close" className="size-5" />
        </button>
      </div>

      <nav className="kyu-scroll-container min-h-0 flex-1 touch-pan-y overscroll-y-none overflow-y-auto scrollbar-hide px-3 py-4" aria-label="Main">
        <ul className="space-y-1">{NAV_ITEMS.map(renderNavItem)}</ul>

        <div className="mt-6 border-t border-[var(--color-border)] pt-5">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">Community</p>
          <ul className="space-y-1">{COMMUNITY_ITEMS.map(renderNavItem)}</ul>
        </div>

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

