import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import useAuthStore from "@/store/authStore";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "@/utils/adminAccess";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { label: "Overview", href: ROUTES.ADMIN, icon: "grid" },
  { label: "Announcements", href: ROUTES.ADMIN_ANNOUNCEMENTS, icon: "megaphone" },
  { label: "Users", href: ROUTES.ADMIN_USERS, icon: "users" },
  { label: "Subjects", href: ROUTES.ADMIN_SUBJECTS, icon: "book" },
  { label: "Languages", href: ROUTES.ADMIN_LANGUAGES, icon: "globe" },
  { label: "Settings", href: ROUTES.ADMIN_SETTINGS, icon: "settings" },
  { label: "Reports", href: ROUTES.ADMIN_REPORTS, icon: "flag" },
  { label: "Research", href: ROUTES.ADMIN_RESEARCH, icon: "chart" },
  { label: "My Researcher Profile", href: ROUTES.ADMIN_RESEARCHERS, icon: "users" },
];
const ICON_PATHS = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  megaphone: <><path d="m3 11 18-6v14L3 13z"/><path d="m7 14 2 6h4l-2-7"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
  globe: <><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
  settings: <><path d="M9.25 2.75h5.5l.65 2.5c.48.16.94.35 1.37.57l2.3-1.2 3.9 3.9-1.2 2.3c.22.43.41.89.57 1.37l2.5.65v5.5l-2.5.65c-.16.48-.35.94-.57 1.37l1.2 2.3-3.9 3.9-2.3-1.2c-.43.22-.89.41-1.37.57l-.65 2.5h-5.5l-.65-2.5a8.2 8.2 0 0 1-1.37-.57l-2.3 1.2-3.9-3.9 1.2-2.3a8.2 8.2 0 0 1-.57-1.37l-2.5-.65v-5.5l2.5-.65c.16-.48.35-.94.57-1.37l-1.2-2.3 3.9-3.9 2.3 1.2c.43-.22.89-.41 1.37-.57l.65-2.5Z" transform="translate(1.25 0) scale(.9)"/><path d="m12 8.5 3.03 1.75v3.5L12 15.5l-3.03-1.75v-3.5L12 8.5Z"/></>,
  flag: <><path d="M4 22V4"/><path d="M4 4c7-5 9 5 16 0v12c-7 5-9-5-16 0"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>,
};

function NavIcon({ name }) {
  if (name === "settings") {
    return (
      <svg
        viewBox="60 60 260 260"
        className="size-[1.125rem] shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={18.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g transform="translate(190,190)">
          <path d="
            M 0 -130
            C 10 -130 18 -123 20 -113
            L 23 -98
            C 32 -95 41 -90 49 -84
            L 63 -89
            C 73 -92 84 -88 90 -79
            L 110 -45
            C 116 -36 114 -24 106 -18
            L 94 -9
            C 95 -6 96 0 96 0
            C 96 6 95 9 94 9
            L 106 18
            C 114 24 116 36 110 45
            L 90 79
            C 84 88 73 92 63 89
            L 49 84
            C 41 90 32 95 23 98
            L 20 113
            C 18 123 10 130 0 130
            C -10 130 -18 123 -20 113
            L -23 98
            C -32 95 -41 90 -49 84
            L -63 89
            C -73 92 -84 88 -90 79
            L -110 45
            C -116 36 -114 24 -106 18
            L -94 9
            C -95 6 -96 0 -96 0
            C -96 -6 -95 -9 -94 -9
            L -106 -18
            C -114 -24 -116 -36 -110 -45
            L -90 -79
            C -84 -88 -73 -92 -63 -89
            L -49 -84
            C -41 -90 -32 -95 -23 -98
            L -20 -113
            C -18 -123 -10 -130 0 -130
            Z
          "/>
          <circle cx="0" cy="0" r="52"/>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-[1.125rem] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

export default function AdminNav({ className }) {
  const router = useRouter();
  const highestRole = useAuthStore((state) => state.highestRole);
  const visibleItems = NAV_ITEMS.filter((item) => {
    const access = ADMIN_ROUTE_ACCESS.find((entry) => entry.href === item.href);
    return access && hasMinimumRole(highestRole, access.minRole);
  });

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
                  data-active={active ? "true" : "false"}
                  className={cn(
                    "kyu-admin-nav-link group relative isolate inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 sm:px-4",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-low)]",
                    active
                      ? "text-[var(--md-sys-color-on-secondary-container)]"
                      : "text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]"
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