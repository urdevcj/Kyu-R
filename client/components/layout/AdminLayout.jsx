import Link from "next/link";
import { useRouter } from "next/router";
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
  const { isReady } = useRoleGuard("admin");

  const isActive = (href) =>
    href === ROUTES.ADMIN
      ? router.pathname === href
      : router.pathname === href || router.pathname.startsWith(href + "/");

  if (!isReady) return null;

  return (
    <section className="mx-auto min-w-0 w-full max-w-screen-2xl space-y-6 sm:space-y-8">
      <div className="border-b border-[var(--color-border)]">
        <nav
          className="-mb-px flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain scrollbar-hide"
          aria-label="Admin navigation"
        >
          {ADMIN_NAV.map(({ label, href }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-12 shrink-0 items-center justify-center whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors sm:px-4",
                  "focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring-color)]",
                  active
                    ? "border-[var(--color-brand)] text-[var(--color-brand)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
