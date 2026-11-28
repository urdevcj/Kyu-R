import Link from "next/link";
import { useRouter } from "next/router";
import { useRoleGuard } from "../../hooks/useRoleGuard";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const ADMIN_NAV = [
  { label: "Overview", href: ROUTES.ADMIN },
  { label: "Users", href: ROUTES.ADMIN_USERS },
  { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS },
  { label: "Languages", href: ROUTES.ADMIN_LANGUAGES },
  { label: "Settings", href: ROUTES.ADMIN_SETTINGS },
  { label: "Reports", href: ROUTES.ADMIN_REPORTS },
  { label: "Research", href: ROUTES.ADMIN_RESEARCH },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { isReady } = useRoleGuard("admin");

  if (!isReady) return null;

  const isActive = (href) =>
    href === ROUTES.ADMIN
      ? router.pathname === href
      : router.pathname === href || router.pathname.startsWith(href + "/");

  return (
    <section className="min-w-0 space-y-5 sm:space-y-7">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-2 shadow-[var(--shadow-card)]">
        <nav
          className="flex min-w-0 gap-1 overflow-x-auto scrollbar-hide"
          aria-label="Admin navigation"
        >
          {ADMIN_NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "min-h-10 shrink-0 rounded-xl px-3 sm:px-4 inline-flex items-center justify-center text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors",
                isActive(href)
                  ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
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
