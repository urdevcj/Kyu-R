import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const PAGE_TITLES = [
  { matches: (path) => path === ROUTES.DASHBOARD, title: "Dashboard" },
  { matches: (path) => path === ROUTES.LIBRARY, title: "Quiz Library" },
  { matches: (path) => path.startsWith("/library/"), title: "Quiz Details" },
  { matches: (path) => path === ROUTES.CREATE, title: "Create" },
  { matches: (path) => path.startsWith("/create/"), title: "Edit Quiz" },
  { matches: (path) => path === ROUTES.PERFORMANCE, title: "Performance" },
  { matches: (path) => path === ROUTES.ANNOUNCEMENTS, title: "Announcements" },
  { matches: (path) => path === ROUTES.PROFILE_SETTINGS, title: "Settings" },
  { matches: (path) => path === ROUTES.PROFILE_HISTORY, title: "Quiz History" },
  { matches: (path) => path === ROUTES.PROFILE_SAVED, title: "Saved Quizzes" },
  { matches: (path) => path === ROUTES.PROFILE, title: "My Profile" },
  { matches: (path) => path === ROUTES.ADMIN || path.startsWith("/admin/"), title: "Administration" },
  { matches: (path) => path === ROUTES.ROOM_CREATE, title: "Create a Room" },
  { matches: (path) => path.startsWith("/room/") && path.endsWith("/lobby"), title: "Room Lobby" },
  { matches: (path) => path.startsWith("/review/"), title: "Quiz Review" },
  { matches: (path) => path.startsWith("/solo/"), title: "Solo Practice" },
];

export default function TopBar({ onToggleSidebar, isMobileSidebarOpen = false }) {
  const router = useRouter();
  const pathname = router.pathname;
  const isProfileSection = pathname === ROUTES.PROFILE || pathname.startsWith(`${ROUTES.PROFILE}/`);
  const isSettingsPage = pathname === ROUTES.PROFILE_SETTINGS;
  const page = PAGE_TITLES.find(({ matches }) => matches(pathname))?.title ?? "Kyu-R";

  return (
    <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex h-16 max-w-[1920px] items-center gap-3 px-[clamp(1rem,2.5vw,2.5rem)]">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isMobileSidebarOpen ? "Close navigation" : "Toggle navigation"}
          aria-controls="kyu-r-sidebar"
          aria-expanded={isMobileSidebarOpen}
          title={isMobileSidebarOpen ? "Close navigation" : "Open navigation"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2"
        >
          {isMobileSidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <h1 key={pathname} className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight text-[var(--color-text)] sm:text-lg">
          {page}
        </h1>

        <nav className="flex shrink-0 items-center gap-1" aria-label="Quick actions">
          <TopBarLink href={ROUTES.ANNOUNCEMENTS} label="Announcements" active={pathname === ROUTES.ANNOUNCEMENTS}>
            <BellIcon />
          </TopBarLink>
          {!isProfileSection && (
            <TopBarLink href={ROUTES.PROFILE} label="My profile" active={false}>
              <ProfileIcon />
            </TopBarLink>
          )}
          {!isSettingsPage && (
            <TopBarLink href={ROUTES.PROFILE_SETTINGS} label="Settings" active={false}>
              <SettingsIcon />
            </TopBarLink>
          )}
        </nav>
      </div>
    </header>
  );
}

function TopBarLink({ href, label, active, children }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
        active
          ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
          : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
      )}
    >
      {children}
    </Link>
  );
}

function MenuIcon() {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
}

function CloseIcon() {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

function BellIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></svg>;
}

function ProfileIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><circle cx="12" cy="8" r="3.25" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></svg>;
}

function SettingsIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" /></svg>;
}
