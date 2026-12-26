import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import useAuthStore from "@/store/authStore";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "@/utils/adminAccess";
import { cn } from "@/utils/cn";
import { KyuIcon } from "@/components/icons";

const NAV_GROUPS = [
  { label: "Workspace", items: [{ label: "Overview", href: ROUTES.ADMIN, icon: "grid" }] },
  {
    label: "People",
    items: [
      { label: "Users", href: ROUTES.ADMIN_USERS, icon: "users" },
      { label: "Announcements", href: ROUTES.ADMIN_ANNOUNCEMENTS, icon: "megaphone" },
      { label: "Reports", href: ROUTES.ADMIN_REPORTS, icon: "flag" },
    ],
  },
  {
    label: "Catalog",
    items: [
      { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS, icon: "book" },
      { label: "Languages", href: ROUTES.ADMIN_LANGUAGES, icon: "globe" },
    ],
  },
  { label: "Platform", items: [{ label: "Settings", href: ROUTES.ADMIN_SETTINGS, icon: "settings" }] },
  {
    label: "Research",
    items: [
      { label: "Research", href: ROUTES.ADMIN_RESEARCH, icon: "chart" },
      { label: "My researcher profile", href: ROUTES.ADMIN_RESEARCHERS, icon: "researcher" },
    ],
  },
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
    <nav
      aria-label="Admin sections"
      className={cn("kyu-admin-navigation mb-7 min-w-0", className)}
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[0_2px_0_rgba(35,25,55,0.04)]">
        <div className="flex items-center gap-2 border-b border-[var(--kyu-border)] px-4 py-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]">
            <KyuIcon name="grid" className="size-4" />
          </span>
          <span className="text-sm font-extrabold text-[var(--kyu-ink)]">Admin workspace</span>
        </div>

        <div
          className="kyu-admin-navigation-scroll flex items-stretch gap-3 overflow-x-auto overscroll-x-contain p-3 scrollbar-hide sm:flex-wrap sm:gap-x-0 sm:gap-y-3"
          tabIndex={0}
          aria-label="Scrollable admin sections"
        >
          {visibleGroups.map((group, index) => (
            <section
              key={group.label}
              aria-label={group.label}
              className={cn(
                "flex shrink-0 flex-col gap-1.5",
                "sm:px-3",
                index > 0 && "sm:border-l sm:border-[var(--kyu-border)]",
                index === 0 && "sm:pl-1",
                index === visibleGroups.length - 1 && "sm:pr-1"
              )}
            >
              <h2 className="px-2 text-[0.625rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-muted)]">
                {group.label}
              </h2>
              <ul className="flex items-center gap-1.5">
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
                          "kyu-admin-section-link group inline-flex min-h-11 items-center gap-2 rounded-xl border px-2.5 text-sm font-bold",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
                          "active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:transform-none",
                          active
                            ? "border-[var(--kyu-purple)]/20 bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)] shadow-[0_2px_0_rgba(94,53,177,0.08)]"
                            : "border-transparent text-[var(--kyu-muted)] hover:border-[var(--kyu-border)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                            active
                              ? "bg-[var(--kyu-purple)] text-white shadow-[0_2px_0_var(--kyu-purple-pressed)]"
                              : "bg-[var(--color-bg-muted)] text-current group-hover:bg-[var(--kyu-purple-soft)] group-hover:text-[var(--kyu-purple)]"
                          )}
                          aria-hidden="true"
                        >
                          <KyuIcon name={item.icon} className="size-4" />
                        </span>
                        <span className="whitespace-nowrap">{item.label}</span>
                        {active && (
                          <span className="ml-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/85 text-[var(--kyu-purple)]" aria-hidden="true">
                            <KyuIcon name="check" className="size-3" />
                          </span>
                        )}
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
