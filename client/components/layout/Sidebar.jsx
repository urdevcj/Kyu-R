import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: HomeIcon },
  { label: "Library", href: ROUTES.LIBRARY, icon: BookIcon },
  { label: "Create", href: ROUTES.CREATE, icon: PlusIcon },
  { label: "Performance", href: ROUTES.PERFORMANCE, icon: ChartIcon },
  { label: "Announcements", href: ROUTES.ANNOUNCEMENTS, icon: BellIcon },
  { label: "Profile", href: ROUTES.PROFILE, icon: UserIcon },
];

const ADMIN_ITEMS = [
  { label: "Admin", href: ROUTES.ADMIN, icon: ShieldIcon },
];

export default function Sidebar() {
  const router = useRouter();
  const { isAdmin, user } = useAuthStore();

  const isActive = (href) =>
    href === ROUTES.DASHBOARD
      ? router.pathname === href
      : router.pathname.startsWith(href);

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-[var(--z-sticky)] w-[var(--sidebar-width)] flex-col border-r border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="flex items-center gap-2 px-6 h-16 border-b border-[var(--color-border)] shrink-0">
        <span className="font-display font-800 text-lg text-[var(--color-text)] tracking-tight">
          Kyu‑R
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-btn)] text-sm font-medium transition-[color,background-color,transform] duration-200 ease-out hover:translate-x-0.5",
                  isActive(href)
                    ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {isAdmin() && (
          <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
            <p className="px-3 mb-2 text-xs font-semibold text-[var(--color-text-subtle)] uppercase tracking-wider">
              Admin
            </p>
            <ul className="space-y-1">
              {ADMIN_ITEMS.map(({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-btn)] text-sm font-medium transition-[color,background-color,transform] duration-200 ease-out hover:translate-x-0.5",
                      isActive(href)
                        ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
                    )}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <div className="shrink-0 px-4 py-4 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-3 px-2 py-2 rounded-[var(--radius-btn)]">
          <div className="w-8 h-8 rounded-full bg-[var(--color-brand-light)] flex items-center justify-center text-xs font-bold text-[var(--color-brand)] shrink-0">
            {user?.displayName?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--color-text)] truncate">
              {user?.displayName ?? "Player"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function HomeIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6" />
    </svg>
  );
}

function BookIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function PlusIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function ChartIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
  );
}

function BellIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </svg>
  );
}

function UserIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );
}

function ShieldIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  );
}