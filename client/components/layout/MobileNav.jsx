import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { getNavigationGroups, PRIMARY_MOBILE_NAV } from "../../utils/navigation";
import { KyuIcon } from "../icons";
import { cn } from "../../utils/cn";

export default function MobileNav() {
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreButtonRef = useRef(null);
  const includePlatform = useAuthStore((state) => state.isAdmin());
  const groups = useMemo(() => getNavigationGroups(includePlatform), [includePlatform]);

  useEffect(() => setMoreOpen(false), [router.asPath]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moreOpen]);

  const isActive = (href) => {
    if (href === ROUTES.DASHBOARD) return router.pathname === href;
    if (href === ROUTES.PROFILE) {
      return [ROUTES.PROFILE, ROUTES.PROFILE_HISTORY, ROUTES.PROFILE_SETTINGS, "/profile/saved"].includes(router.pathname);
    }
    if (href === ROUTES.ROOM_CREATE) return router.pathname.startsWith("/room/");
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  const primaryHrefs = new Set(PRIMARY_MOBILE_NAV.map((item) => item.href));
  const moreGroups = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => !primaryHrefs.has(item.href)) }))
    .filter((group) => group.items.length > 0);
  const moreActive = moreGroups.some((group) => group.items.some((item) => isActive(item.href)));

  return (
    <div className="kyu-mobile-nav-wrap md:hidden">
      {moreOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/25 backdrop-blur-[1px]"
          aria-label="Close More menu"
          onClick={() => setMoreOpen(false)}
        />
      )}
      <div
        id="kyu-mobile-more"
        aria-label="More navigation"
        hidden={!moreOpen}
        className="absolute bottom-[calc(100%+.625rem)] right-3 z-50 max-h-[min(70dvh,34rem)] w-[min(20rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-2 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.28)]"
      >
        <p className="px-3 pb-2 pt-1 text-sm font-extrabold text-[var(--kyu-ink)]">More</p>
        {moreGroups.map((group, index) => (
          <section key={group.label} aria-label={group.label} className={index > 0 ? "mt-2 border-t border-[var(--kyu-border)] pt-2" : ""}>
            <p className="px-3 pb-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[var(--kyu-muted)]">{group.label}</p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]",
                        active ? "bg-[var(--kyu-purple)] text-white shadow-[0_2px_0_var(--kyu-purple-pressed)]" : "text-[var(--kyu-ink)] hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)]"
                      )}
                    >
                      <KyuIcon name={item.icon} className="h-5 w-5 shrink-0" />
                      <span className="min-w-0 truncate">{item.label}</span>
                      {active && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-white" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <nav aria-label="Primary navigation" className="relative z-50 grid grid-cols-4 gap-1 rounded-t-2xl border-t border-[var(--kyu-border)] bg-[var(--kyu-card)] px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-8px_28px_-20px_rgba(0,0,0,0.24)]">
        {PRIMARY_MOBILE_NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[0.68rem] font-extrabold transition-[color,background-color,transform] duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] active:scale-[0.97] motion-reduce:transition-none",
                active ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "text-[var(--kyu-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]"
              )}
            >
              <span className={cn("flex h-7 w-9 items-center justify-center rounded-lg", active && "bg-[var(--kyu-purple)] text-white shadow-[0_2px_0_var(--kyu-purple-pressed)]")}>
                <KyuIcon name={item.icon} className="h-5 w-5" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          ref={moreButtonRef}
          type="button"
          aria-expanded={moreOpen}
          aria-controls="kyu-mobile-more"
          onClick={() => setMoreOpen((open) => !open)}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[0.68rem] font-extrabold transition-[color,background-color,transform] duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] active:scale-[0.97] motion-reduce:transition-none",
            moreOpen || moreActive ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "text-[var(--kyu-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]"
          )}
        >
          <span className={cn("flex h-7 w-9 items-center justify-center rounded-lg", (moreOpen || moreActive) && "bg-[var(--kyu-purple)] text-white shadow-[0_2px_0_var(--kyu-purple-pressed)]")}>
            <KyuIcon name="menu" className="h-5 w-5" />
          </span>
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
