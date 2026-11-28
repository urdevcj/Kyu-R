import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.DASHBOARD, icon: HomeIcon },
  { label: "Library", href: ROUTES.LIBRARY, icon: BookIcon },
  { label: "Create", href: ROUTES.CREATE, icon: PlusIcon },
  { label: "Stats", href: ROUTES.PERFORMANCE, icon: ChartIcon },
  { label: "Updates", href: ROUTES.ANNOUNCEMENTS, icon: BellIcon },
  { label: "Profile", href: ROUTES.PROFILE, icon: UserIcon },
];

export default function BottomNav() {
  const router = useRouter();
  const { user } = useAuthStore();

  if (!user) return null;

  const isActive = (href) =>
    href === ROUTES.DASHBOARD
      ? router.pathname === href
      : router.pathname.startsWith(href);

  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-[var(--z-sticky)] lg:hidden bg-[var(--color-bg)] border-t border-[var(--color-border)] safe-bottom">
        <nav
          className="relative flex items-stretch h-[var(--nav-height)]"
          aria-label="Main navigation"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0.5">
            <span className="block h-full w-1/6 rounded-full bg-[var(--color-brand)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: `translateX(${Math.max(0, NAV_ITEMS.findIndex(({ href }) => isActive(href))) * 100}%)` }} />
          </span>
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-0.5 touch-target transition-colors",
                isActive(href)
                  ? "text-[var(--color-brand)]"
                  : "text-[var(--color-text-subtle)] hover:text-[var(--color-text-muted)]"
              )}
              aria-current={isActive(href) ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-[transform,color] duration-300 ease-out",
                  isActive(href) && "scale-110 -translate-y-0.5"
                )}
              />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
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

function BellIcon({ className }) {\n  return (\n    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>\n      <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />\n    </svg>\n  );\n}\n\nfunction UserIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );
}