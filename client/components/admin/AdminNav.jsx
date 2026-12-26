import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import useAuthStore from "@/store/authStore";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "@/utils/adminAccess";
import { cn } from "@/utils/cn";
import { KyuIcon } from "@/components/icons";

const NAV_GROUPS = [
  { label: "Workspace", items: [{ label: "Overview", href: ROUTES.ADMIN, icon: "grid" }] },
  { label: "People & community", items: [
    { label: "Users", href: ROUTES.ADMIN_USERS, icon: "users" },
    { label: "Announcements", href: ROUTES.ADMIN_ANNOUNCEMENTS, icon: "megaphone" },
    { label: "Reports", href: ROUTES.ADMIN_REPORTS, icon: "flag" },
  ] },
  { label: "Catalog", items: [
    { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS, icon: "book" },
    { label: "Languages", href: ROUTES.ADMIN_LANGUAGES, icon: "globe" },
  ] },
  { label: "Platform", items: [{ label: "Settings", href: ROUTES.ADMIN_SETTINGS, icon: "settings" }] },
  { label: "Research", items: [
    { label: "Research", href: ROUTES.ADMIN_RESEARCH, icon: "chart" },
    { label: "My researcher profile", href: ROUTES.ADMIN_RESEARCHERS, icon: "researcher" },
  ] },
];

export default function AdminNav({ className }) {
  const router = useRouter();
  const highestRole = useAuthStore((state) => state.highestRole);
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const access = ADMIN_ROUTE_ACCESS.find((entry) => entry.href === item.href);
      return access && hasMinimumRole(highestRole, access.minRole);
    }),
  })).filter((group) => group.items.length > 0);

  return (
    <nav aria-label="Admin sections" className={cn("kyu-admin-navigation mb-7 min-w-0", className)}>
      <div className="kyu-admin-navigation-shell overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-sm">
        <div className="kyu-admin-navigation-heading flex items-center justify-between gap-3 border-b border-[var(--kyu-border)] px-4 py-3">
          <span className="text-sm font-extrabold text-[var(--kyu-ink)]">Workspace</span>
          <span className="text-xs font-semibold text-[var(--kyu-muted)]">Admin</span>
        </div>
        <div className="kyu-admin-navigation-scroll flex items-stretch gap-2 overflow-x-auto overscroll-x-contain p-2 scrollbar-hide" tabIndex={0} aria-label="Scrollable admin navigation">
          {visibleGroups.map((group) => (
            <section key={group.label} className="kyu-admin-navigation-group flex shrink-0 flex-col gap-1 rounded-xl bg-[var(--color-bg-muted)]/70 p-1.5" aria-label={group.label}>
              <span className="kyu-admin-navigation-group-label px-2 py-1 text-[0.625rem] font-extrabold uppercase tracking-[0.1em] text-[var(--kyu-muted)]">{group.label}</span>
              <ul role="list" className="kyu-admin-navigation-list flex items-center gap-1">
                {group.items.map((item) => {
                  const active = item.href === ROUTES.ADMIN
                    ? router.pathname === item.href
                    : router.pathname === item.href || router.pathname.startsWith(item.href + "/");
                  return (
                    <li key={item.href} className="shrink-0">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        data-active={active ? "true" : "false"}
                        className={cn(
                          "kyu-admin-nav-link inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-bold transition-[color,background-color,box-shadow] duration-150",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-1",
                          active
                            ? "is-active bg-[var(--kyu-purple)] text-white shadow-[0_2px_0_var(--kyu-purple-pressed)]"
                            : "text-[var(--kyu-muted)] hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)]"
                        )}
                      >
                        <KyuIcon name={item.icon} className="size-[1.0625rem] shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </nav>
  );
}
