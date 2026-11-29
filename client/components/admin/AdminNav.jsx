import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import useAuthStore from "@/store/authStore";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { label: "Overview", href: ROUTES.ADMIN, minRole: Roles.RESEARCHER, icon: "grid" },
  { label: "Announcements", href: ROUTES.ADMIN_ANNOUNCEMENTS, minRole: Roles.RESEARCHER, icon: "megaphone" },
  { label: "Users", href: ROUTES.ADMIN_USERS, minRole: Roles.DEVELOPER, icon: "users" },
  { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS, minRole: Roles.RESEARCHER, icon: "book" },
  { label: "Languages", href: ROUTES.ADMIN_LANGUAGES, minRole: Roles.RESEARCHER, icon: "globe" },
  { label: "Settings", href: ROUTES.ADMIN_SETTINGS, minRole: Roles.DEVELOPER, icon: "settings" },
  { label: "Reports", href: ROUTES.ADMIN_REPORTS, minRole: Roles.RESEARCHER, icon: "flag" },
  { label: "Research", href: ROUTES.ADMIN_RESEARCH, minRole: Roles.RESEARCHER, icon: "chart" },
];

const ROLE_HIERARCHY = [Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT];
const ICON_PATHS = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  megaphone: <><path d="m3 11 18-6v14L3 13z"/><path d="m7 14 2 6h4l-2-7"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
  globe: <><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8z"/></>,
  flag: <><path d="M4 22V4"/><path d="M4 4c7-5 9 5 16 0v12c-7 5-9-5-16 0"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>,
};

function NavIcon({ name }) {
  return <svg viewBox="0 0 24 24" className="size-[1.125rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON_PATHS[name]}</svg>;
}

function hasMinRole(highestRole, minRole) {
  const userIndex = ROLE_HIERARCHY.indexOf(highestRole);
  const minIndex = ROLE_HIERARCHY.indexOf(minRole);
  return userIndex !== -1 && userIndex <= minIndex;
}

export default function AdminNav({ className }) {
  const router = useRouter();
  const highestRole = useAuthStore((state) => state.highestRole);
  const visibleItems = NAV_ITEMS.filter((item) => hasMinRole(highestRole, item.minRole));

  return (
    <nav aria-label="Admin navigation" className={cn("mb-6 min-w-0", className)}>
      <div className="rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-2 shadow-[var(--md-sys-elevation-level1)]">
        <ul role="list" className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain pb-0.5 scrollbar-hide">
          {visibleItems.map((item) => {
            const active = item.href === ROUTES.ADMIN ? router.pathname === item.href : router.pathname === item.href || router.pathname.startsWith(item.href + "/");
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-200 sm:px-4",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-low)]",
                    active
                      ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] shadow-[var(--md-sys-elevation-level1)]"
                      : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-on-surface)]/[0.06] hover:text-[var(--md-sys-color-on-surface)]"
                  )}
                >
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}