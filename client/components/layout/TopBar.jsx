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
  { matches: (path) => path === ROUTES.LEADERBOARD, title: "Global Leaderboard", description: "See how you rank across Kyu-R" },
  { matches: (path) => path === ROUTES.ANNOUNCEMENTS, title: "Announcements", description: "The latest updates from Kyu-R" },
  { matches: (path) => path === ROUTES.NOTIFICATIONS, title: "Notifications", description: "Announcements and replies that need your attention" },
  { matches: (path) => path === ROUTES.PROFILE_SETTINGS, title: "Settings", description: "Manage your account and preferences" },
  { matches: (path) => path === ROUTES.PROFILE_HISTORY, title: "Quiz History", description: "Review your previous sessions" },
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
  menuButtonRef,
  unreadCount = 0,
}) {
  const router = useRouter();
  const pathname = router.pathname;
  const page = PAGE_CONTEXT.find(({ matches }) => matches(pathname)) ?? {
    title: "Kyu-R",
    description: "Learn. Compete. Grow.",
  };
  const toggleLabel = isMobileSidebarOpen ? "Close navigation" : "Open navigation";

  return (
    <header className="safe-top sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex min-h-16 max-w-[120rem] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-[clamp(1rem,2.5vw,2.5rem)] md:h-16 md:min-h-16 md:py-0">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleSidebar}
          aria-label={toggleLabel}
          aria-controls="kyu-r-sidebar"
          aria-expanded={isMobileSidebarOpen}
          title={toggleLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-[var(--color-text-muted)] transition-[color,background-color,border-color,transform] duration-200 hover:border-[var(--color-border)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] active:scale-[0.96] active:bg-[var(--color-brand-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] md:hidden"
        >
          {isMobileSidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>


        <div key={pathname} className="kyu-topbar-context min-w-0 flex-1">
          <h1
            title={page.title}
            className="break-words font-display text-[0.9rem] font-bold leading-tight tracking-[-0.025em] text-[var(--color-text)] sm:text-base md:text-xl"
          >
            {page.title}
          </h1>
          <p className="mt-1 truncate text-[0.68rem] leading-tight text-[var(--color-text-muted)] sm:text-xs">
            {page.description}
          </p>
        </div>

        <nav className="ml-auto flex shrink-0 items-center gap-1" aria-label="Quick actions">
          <TopBarLink
            href={ROUTES.NOTIFICATIONS}
            label="Notifications"
            active={pathname === ROUTES.NOTIFICATIONS}
            unreadCount={unreadCount}
          >
            <span className="relative inline-flex">
              <BellIcon />
              {unreadCount > 0 && <span className="absolute -right-2 -top-2 inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full border-2 border-[var(--color-bg)] bg-[var(--md-sys-color-error)] px-1 text-[0.625rem] font-bold leading-none text-[var(--md-sys-color-on-error)] tabular-nums" aria-hidden="true">{unreadCount > 99 ? "99+" : unreadCount}</span>}
            </span>
          </TopBarLink>
          <TopBarLink
            href={ROUTES.PROFILE_SETTINGS}
            label="Settings"
            active={pathname === ROUTES.PROFILE_SETTINGS}
          >
            <SettingsIcon />
          </TopBarLink>
        </nav>
      </div>
    </header>
  );
}

function TopBarLink({ href, label, active, children, className, unreadCount = 0 }) {
  return (
    <Link
      href={href}
      aria-label={label === "Notifications" && unreadCount > 0 ? `${label}, ${unreadCount} unread` : label}
      title={label === "Notifications" && unreadCount > 0 ? `${label} (${unreadCount > 99 ? "99+" : unreadCount} unread)` : label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-[color,background-color,transform] duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]",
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
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}


function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" />
      <path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.55 2.55l-.1-.1a1.8 1.8 0 0 0-3.06 1.27v.18a1.8 1.8 0 0 1-3.6 0v-.15a1.8 1.8 0 0 0-3.07-1.27l-.1.1a1.8 1.8 0 1 1-2.55-2.55l.1-.1A1.8 1.8 0 0 0 3.3 12.0h-.15a1.8 1.8 0 0 1 0-3.6h.15a1.8 1.8 0 0 0 1.27-3.07l-.1-.1a1.8 1.8 0 1 1 2.55-2.55l.1.1A1.8 1.8 0 0 0 10.2 1.5v-.15a1.8 1.8 0 0 1 3.6 0v.15a1.8 1.8 0 0 0 3.07 1.27l.1-.1a1.8 1.8 0 1 1 2.55 2.55l-.1.1A1.8 1.8 0 0 0 20.7 8.4h.15a1.8 1.8 0 0 1 0 3.6h-.15A1.8 1.8 0 0 0 19.4 15Z" transform="translate(0 2.1) scale(.92)" />
    </svg>
  );
}
