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
      : router.pathname.startsWith(href);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--color-border)]">
        <nav
          className="flex gap-1 overflow-x-auto scrollbar-hide -mb-px"
          aria-label="Admin navigation"
        >
          {ADMIN_NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                isActive(href)
                  ? "border-[var(--color-brand)] text-[var(--color-brand)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-border-strong)]"
              )}
              aria-current={isActive(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div>{children}</div>
    </div>
  );
}