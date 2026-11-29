import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

const PAGE_CONTEXT = [
  { matches: (path) => path === ROUTES.DASHBOARD, title: "Dashboard", description: "Your learning overview" },
  { matches: (path) => path === ROUTES.LIBRARY, title: "Quiz Library", description: "Discover and explore quizzes" },
  { matches: (path) => path.startsWith("/library/"), title: "Quiz Details", description: "Explore this quiz before you play" },
  { matches: (path) => path === ROUTES.CREATE, title: "Create", description: "Build and manage your quizzes" },
  { matches: (path) => path.startsWith("/create/"), title: "Edit Quiz", description: "Make changes to your quiz" },
  { matches: (path) => path === ROUTES.PERFORMANCE, title: "Performance", description: "Track your learning progress" },
  { matches: (path) => path === ROUTES.ANNOUNCEMENTS, title: "Announcements", description: "The latest updates from Kyu-R" },
  { matches: (path) => path === ROUTES.PROFILE_SETTINGS, title: "Settings", description: "Manage your account and preferences" },
  { matches: (path) => path === ROUTES.PROFILE_HISTORY, title: "Quiz History", description: "Review your previous sessions" },
  { matches: (path) => path === ROUTES.PROFILE_SAVED, title: "Saved Quizzes", description: "Your saved learning collection" },
  { matches: (path) => path === ROUTES.PROFILE, title: "My Profile", description: "Your profile and learning activity" },
  { matches: (path) => path === ROUTES.ADMIN || path.startsWith("/admin/"), title: "Administration", description: "Manage and oversee Kyu-R" },
  { matches: (path) => path === ROUTES.ROOM_CREATE, title: "Create a Room", description: "Set up a multiplayer session" },
  { matches: (path) => path.startsWith("/room/") && path.endsWith("/lobby"), title: "Room Lobby", description: "Get ready to play together" },
  { matches: (path) => path.startsWith("/room/") && path.endsWith("/results"), title: "Room Results", description: "See how everyone performed" },
  { matches: (path) => path.startsWith("/review/"), title: "Quiz Review", description: "Review your quiz session" },
  { matches: (path) => path.startsWith("/solo/"), title: "Solo Practice", description: "Practice at your own pace" },
];

export default function TopBar({
  onToggleSidebar,
  isMobileSidebarOpen = false,
  isDesktopNav = false,
  isSidebarCollapsed = true,
  menuButtonRef,
}) {
  const router = useRouter();
  const pathname = router.pathname;
  const isProfileSection = pathname === ROUTES.PROFILE || pathname.startsWith(`${ROUTES.PROFILE}/`);
  const isSettingsPage = pathname === ROUTES.PROFILE_SETTINGS;
  const page = PAGE_CONTEXT.find(({ matches }) => matches(pathname)) ?? {
    title: "Kyu-R",
    description: "Learn. Compete. Grow.",
  };

  const toggleLabel = isDesktopNav
    ? (isSidebarCollapsed ? "Expand navigation" : "Collapse navigation")
    : (isMobileSidebarOpen ? "Close navigation" : "Open navigation");

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)] safe-top">
      <div className="flex min-h-16 items-stretch">
        <div
          className={cn(
            "hidden shrink-0 items-center gap-3 border-r border-[var(--color-border)] px-4 transition-[width,padding] duration-300 xl:flex",
            isSidebarCollapsed ? "justify-center" : "justify-start"
          )}
          style={{ width: isSidebarCollapsed ? "4.75rem" : "var(--sidebar-width)" }}
        >
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onToggleSidebar}
            aria-label={toggleLabel}
            aria-controls="kyu-r-sidebar"
            aria-expanded={!isSidebarCollapsed}
            title={toggleLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"
          >
            <MenuIcon />
          </button>
          {!isSidebarCollapsed && (
            <Link href={ROUTES.DASHBOARD} aria-label="Kyu-R dashboard" className="flex min-w-0 items-center gap-2 font-display text-lg font-bold tracking-tight text-[var(--color-text)] hover:text-[var(--color-brand)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-sm font-extrabold text-white">K</span>
              <span className="truncate">Kyu-R</span>
            </Link>
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 sm:gap-3 sm:px-5">
          <button
            ref={!isDesktopNav ? menuButtonRef : undefined}
            type="button"
            onClick={onToggleSidebar}
            aria-label={toggleLabel}
            aria-controls="kyu-r-sidebar"
            aria-expanded={isDesktopNav ? !isSidebarCollapsed : isMobileSidebarOpen}
            title={toggleLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] xl:hidden"
          >
            {isMobileSidebarOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link href={ROUTES.DASHBOARD} className="flex shrink-0 items-center gap-2 font-display text-base font-bold tracking-tight text-[var(--color-text)] hover:text-[var(--color-brand)] xl:hidden" aria-label="Kyu-R dashboard">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-sm font-extrabold text-white">K</span>
            <span className="hidden min-[360px]:inline">Kyu-R</span>
          </Link>

          <div className="min-w-0 flex-1 xl:pl-1">
            <div key={pathname} className="min-w-0 animate-in fade-in duration-200">
              <h1 title={page.title} className="truncate text-sm font-semibold tracking-tight text-[var(--color-text)] sm:text-base">
                {page.title}
              </h1>
              <p className="hidden truncate text-xs text-[var(--color-text-muted)] lg:block">
                {page.description}
              </p>
            </div>
          </div>

          <nav className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Quick actions">
            <TopBarLink href={ROUTES.ANNOUNCEMENTS} label="Announcements" active={pathname === ROUTES.ANNOUNCEMENTS}>
              <BellIcon />
            </TopBarLink>
            {!isProfileSection && (
              <TopBarLink className="hidden sm:flex" href={ROUTES.PROFILE} label="My profile" active={false}>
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
      </div>
    </header>
  );
}

function TopBarLink({ href, label, active, children, className }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]",
        className,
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
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" />
    </svg>
  );
}
