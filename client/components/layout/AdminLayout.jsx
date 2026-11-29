import Link from "next/link";
import { useRouter } from "next/router";
import { useLayoutEffect, useRef, useState } from "react";
import { useRoleGuard } from "../../hooks/useRoleGuard";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const ADMIN_NAV = [
  { label: "Overview", href: ROUTES.ADMIN },
  { label: "Announcements", href: ROUTES.ADMIN_ANNOUNCEMENTS },
  { label: "Community feed", href: ROUTES.ANNOUNCEMENTS },
  { label: "Users", href: ROUTES.ADMIN_USERS },
  { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS },
  { label: "Languages", href: ROUTES.ADMIN_LANGUAGES },
  { label: "Settings", href: ROUTES.ADMIN_SETTINGS },
  { label: "Reports", href: ROUTES.ADMIN_REPORTS },
  { label: "Research", href: ROUTES.ADMIN_RESEARCH },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const navRef = useRef(null);
  const activeTabRef = useRef(null);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, visible: false });
  const { isReady } = useRoleGuard("admin");

  const isActive = (href) =>
    href === ROUTES.ADMIN
      ? router.pathname === href
      : router.pathname === href || router.pathname.startsWith(href + "/");

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeTab = activeTabRef.current;
    if (!nav || !activeTab) return undefined;

    let frame = 0;
    const updateIndicator = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const navRect = nav.getBoundingClientRect();
        const tabRect = activeTab.getBoundingClientRect();
        setIndicator({
          x: tabRect.left - navRect.left + nav.scrollLeft,
          width: tabRect.width,
          visible: true,
        });
      });
    };

    updateIndicator();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateIndicator) : null;
    observer?.observe(nav);
    window.addEventListener("resize", updateIndicator);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [router.asPath]);

  if (!isReady) return null;

  return (
    <section className="min-w-0 space-y-5 sm:space-y-7">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-2 shadow-[var(--shadow-card)]">
        <nav
          ref={navRef}
          className="relative flex min-w-0 gap-1 overflow-x-auto scrollbar-hide"
          aria-label="Admin navigation"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 rounded-xl bg-gradient-to-r from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 ring-1 ring-inset ring-fuchsia-500/10 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:from-pink-400/15 dark:via-fuchsia-400/15 dark:to-violet-400/15"
            style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width, opacity: indicator.visible ? 1 : 0 }}
          />
          {ADMIN_NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              ref={isActive(href) ? activeTabRef : undefined}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "relative z-[1] min-h-10 shrink-0 rounded-xl px-3 sm:px-4 inline-flex items-center justify-center text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-300",
                isActive(href)
                  ? "text-fuchsia-700 dark:text-fuchsia-300"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
