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

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 shadow-[0_1px_0_rgb(0_0_0/0.02)] backdrop-blur-xl safe-top">
      <div className="mx-auto flex h-16 max-w-[1920px] items-center gap-2 px-3 sm:gap-3 sm:px-[clamp(1rem,2.5vw,2.5rem)]">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleSidebar}
          aria-label={isDesktopNav
            ? (isSidebarCollapsed ? "Expand navigation" : "Collapse navigation")
            : (isMobileSidebarOpen ? "Close navigation" : "Open navigation")}
          aria-controls="kyu-r-sidebar"
          aria-expanded={isDesktopNav ? !isSidebarCollapsed : isMobileSidebarOpen}
          title={isDesktopNav
            ? (isSidebarCollapsed ? "Expand navigation" : "Collapse navigation")
            : (isMobileSidebarOpen ? "Close navigation" : "Open navigation")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] shadow-sm transition-[transform,background-color,color,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/35 hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2"
        >
          {isMobileSidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link
          href={ROUTES.DASHBOARD}
          className="flex min-w-0 shrink-0 items-center gap-2 font-display text-base font-extrabold tracking-tight text-[var(--color-text)] transition-colors hover:text-[var(--color-brand)] xl:hidden"
          aria-label="Kyu-R dashboard"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-sm font-extrabold text-white shadow-md shadow-fuchsia-500/20">K</span>
          <span>Kyu-R</span>
        </Link>

        <div className="hidden min-w-0 flex-1 xl:block" aria-hidden="true" />

        <nav className="ml-auto flex shrink-0 items-center gap-2" aria-label="Quick actions">
          <TopBarLink
            href={ROUTES.ANNOUNCEMENTS}
            label="Announcements"
            active={pathname === ROUTES.ANNOUNCEMENTS}
          >
            <BellIcon />
          </TopBarLink>
          {!isProfileSection && (
            <TopBarLink className="hidden sm:flex" href={ROUTES.PROFILE} label="My profile" active={false}>
              <ProfileIcon />
            </TopBarLink>
          )}
          {!isSettingsPage && (
            <TopBarLink
              href={ROUTES.PROFILE_SETTINGS}
              label="Settings"
              active={false}
            >
              <SettingsIcon />
            </TopBarLink>
          )}
        </nav>
      </div>

      <div className="mx-auto flex min-h-[4.25rem] max-w-[1920px] items-center px-[clamp(1rem,2.5vw,2.5rem)] pb-3 pt-1 xl:min-h-[4.5rem]">
        <div key={pathname} className="min-w-0 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-subtle)] sm:text-[11px]">
            {page.title === "Dashboard" ? "YOUR WORKSPACE" : "KYU-R WORKSPACE"}
          </p>
          <h1 className="mt-0.5 truncate font-display text-lg font-bold tracking-tight text-[var(--color-text)] sm:text-xl">
            {page.title}
          </h1>
          <p className="hidden text-xs text-[var(--color-text-muted)] sm:block sm:text-sm">
            {page.description}
          </p>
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
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-[transform,background-color,color,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
        className,
        active
          ? "border-transparent bg-brand-gradient text-white shadow-md shadow-fuchsia-500/20"
          : "border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] hover:border-fuchsia-300/60 hover:bg-gradient-to-r hover:from-pink-500/10 hover:via-fuchsia-500/10 hover:to-violet-500/10 hover:text-fuchsia-700 dark:hover:text-fuchsia-300"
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" />
    </svg>
  );
}
