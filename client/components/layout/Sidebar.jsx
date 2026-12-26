import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { getNavigationGroups } from "../../utils/navigation";
import { cn } from "../../utils/cn";
import BrandMark from "../ui/BrandMark";
import { KyuIcon } from "../icons";

export default function Sidebar({
  sidebarRef,
  isDesktopNav = false,
  isMobileOpen = false,
  onNavigate,
  onClose,
}) {
  const router = useRouter();
  const includePlatform = useAuthStore((state) => state.isAdmin());
  const groups = getNavigationGroups(includePlatform);

  const isActive = (href) => {
    if (href === ROUTES.DASHBOARD) return router.pathname === href;
    if (href === ROUTES.PROFILE) {
      return [ROUTES.PROFILE, ROUTES.PROFILE_HISTORY, ROUTES.PROFILE_SETTINGS, "/profile/saved"].includes(router.pathname);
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
          onClick={onNavigate}
          className={cn(
            "group relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-bold",
            "transition-[color,background-color,transform,box-shadow] duration-150 ease-out",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
            "active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:transform-none",
            active
              ? "bg-[var(--kyu-purple)] text-white shadow-[0_3px_0_var(--kyu-purple-pressed)]"
              : "text-[var(--kyu-muted)] hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)]"
          )}
        >
          <span className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
            active ? "bg-white/15 text-white" : "bg-transparent text-current group-hover:bg-white/70"
          )}>
            <KyuIcon name={icon} className="h-5 w-5" />
          </span>
          <span className="min-w-0 truncate whitespace-nowrap">{label}</span>
          {active && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-white" aria-hidden="true" />}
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
        "kyu-sidebar fixed z-[var(--z-modal)] flex w-[min(19rem,calc(100vw-1rem))] flex-col border border-[var(--color-border)] bg-[var(--kyu-card)] pt-0 shadow-[0_24px_72px_-24px_rgba(0,0,0,0.28)] md:inset-y-0 md:left-0 md:z-[var(--z-sticky)] md:w-[var(--sidebar-width)] md:rounded-none md:border-y-0 md:border-l-0 md:border-r md:pt-0 md:shadow-none"
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--kyu-border)] px-4">
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          aria-label="Kyu-R dashboard"
          className="inline-flex min-w-0 shrink-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2"
        >
          <BrandMark className="size-10 shrink-0" />
          <span className="truncate font-display text-lg font-extrabold tracking-tight text-[var(--kyu-purple)]">Kyu-R</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] md:hidden"
        >
          <KyuIcon name="close" className="size-5" />
        </button>
      </div>

      <nav className="kyu-scroll-container min-h-0 flex-1 touch-pan-y overscroll-y-none overflow-y-auto scrollbar-hide px-3 py-4" aria-label="Main">
        {groups.map((group, index) => (
          <section key={group.label} aria-label={group.label} className={index > 0 ? "mt-5 border-t border-[var(--kyu-border)] pt-4" : ""}>
            <p className="mb-2 px-3 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-muted)]">{group.label}</p>
            <ul className="space-y-1">{group.items.map(renderNavItem)}</ul>
          </section>
        ))}
      </nav>
    </aside>
  );
}
