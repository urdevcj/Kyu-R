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
      <div className="kyu-admin-navigation-shell">
        <div className="kyu-admin-navigation-heading">
          <span>Workspace</span>
          <span className="kyu-admin-navigation-hint">Choose an area</span>
        </div>
        <div className="kyu-admin-navigation-scroll" tabIndex={0} aria-label="Scrollable admin navigation">
          {visibleGroups.map((group) => (
            <section key={group.label} className="kyu-admin-navigation-group" aria-label={group.label}>
              <span className="kyu-admin-navigation-group-label">{group.label}</span>
              <ul role="list" className="kyu-admin-navigation-list">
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
                          "kyu-admin-nav-link inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2",
                          active ? "is-active" : "text-[var(--kyu-muted)] hover:text-[var(--kyu-ink)]"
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
