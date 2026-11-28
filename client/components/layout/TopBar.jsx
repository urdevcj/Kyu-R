import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuthStore } from "../../store";
import { useModal } from "../../hooks/useModal";
import { logout } from "../../services/auth.service";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

export default function TopBar() {
  const router = useRouter();
  const { user, highestRole, clear } = useAuthStore();
  const { openModal } = useModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  const pageTitle = getPageTitle(router.pathname);
  const displayName = user?.displayName?.trim() || "Player";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    router.events.on("routeChangeStart", closeMenu);
    return () => router.events.off("routeChangeStart", closeMenu);
  }, [router.events]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      clear();
      await router.push(ROUTES.LOGIN);
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-xl safe-top">
      <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link
            href={ROUTES.DASHBOARD}
            className="shrink-0 font-display text-base font-extrabold tracking-tight text-[var(--color-text)] transition-colors hover:text-[var(--color-brand)] lg:hidden"
            aria-label="Kyu-R home"
          >
            Kyu‑R
          </Link>

          {pageTitle && (
            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <span className="h-5 w-px bg-[var(--color-border)]" aria-hidden="true" />
              <h1 className="truncate font-display text-lg font-bold tracking-tight text-[var(--color-text)]">
                {pageTitle}
              </h1>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => openModal("quickJoin")}
            className={cn(
              "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 sm:px-4 text-sm font-semibold",
              "bg-[var(--color-brand)] text-white shadow-sm shadow-[var(--color-brand)]/15",
              "transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-[var(--color-brand-hover)] hover:shadow-md active:translate-y-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2"
            )}
          >
            <JoinIcon className="h-4 w-4 shrink-0" />
            <span>Quick Join</span>
          </button>

          <Link
            href={ROUTES.ROOM_CREATE}
            className={cn(
              "hidden min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)] md:inline-flex",
              "transition-[transform,color,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-brand)]/40 hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] active:translate-y-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2"
            )}
          >
            <PlusIcon className="h-4 w-4" />
            Host Game
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-brand)]/15",
                "bg-[var(--color-brand-light)] text-sm font-bold text-[var(--color-brand)]",
                "transition-[transform,background-color,box-shadow] duration-200 hover:scale-[1.04] hover:shadow-md active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
                menuOpen && "ring-2 ring-[var(--color-brand)]/20"
              )}
              aria-label="Open account menu"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-controls="topbar-account-menu"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                initials || "?"
              )}
            </button>

            {menuOpen && (
              <div
                id="topbar-account-menu"
                className="absolute right-0 top-full z-[var(--z-dropdown)] mt-3 w-[min(19rem,calc(100vw-2rem))] origin-top-right overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-[0_18px_55px_-18px_rgba(20,15,45,0.28)] animate-fade-in"
              >
                <div className="bg-gradient-to-br from-[var(--color-brand-light)] to-[var(--color-bg)] px-4 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-brand)]/15 bg-[var(--color-bg)] text-sm font-bold text-[var(--color-brand)] shadow-sm">
                      {user?.photoURL ? (
                        <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
                      ) : (
                        initials || "?"
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[var(--color-text)]">
                        {displayName}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-muted)]">
                        {highestRole || "Player"}
                      </p>
                    </div>
                    <span className="rounded-full border border-[var(--color-brand)]/15 bg-[var(--color-bg)]/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-brand)]">
                      Account
                    </span>
                  </div>
                </div>

                <nav aria-label="Account navigation" className="p-2">
                  <TopBarLink href={ROUTES.PROFILE} onClick={() => setMenuOpen(false)} icon={<UserIcon />}>
                    My profile
                  </TopBarLink>
                  <TopBarLink href={ROUTES.PROFILE_SETTINGS} onClick={() => setMenuOpen(false)} icon={<SettingsIcon />}>
                    Settings
                  </TopBarLink>
                  <TopBarLink href={ROUTES.PROFILE_HISTORY} onClick={() => setMenuOpen(false)} icon={<HistoryIcon />}>
                    Quiz history
                  </TopBarLink>
                </nav>

                <div className="border-t border-[var(--color-border)] p-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[var(--color-error)] transition-colors hover:bg-[var(--color-error)]/8 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogoutIcon />
                    {loggingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function TopBarLink({ href, onClick, icon, children }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-[color,background-color,transform] duration-200 hover:translate-x-0.5 hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"
    >
      <span className="text-[var(--color-text-subtle)] transition-colors group-hover:text-[var(--color-brand)]">
        {icon}
      </span>
      {children}
    </Link>
  );
}

function IconBase({ children, className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function JoinIcon({ className }) {
  return <IconBase className={className}><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></IconBase>;
}

function PlusIcon({ className }) {
  return <IconBase className={className}><path d="M12 5v14M5 12h14" /></IconBase>;
}

function UserIcon() {
  return <IconBase><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="8" r="4" /></IconBase>;
}

function SettingsIcon() {
  return <IconBase><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8H16l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.8Z" transform="translate(-1 -1) scale(1.08)" /></IconBase>;
}

function HistoryIcon() {
  return <IconBase><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></IconBase>;
}

function LogoutIcon() {
  return <IconBase><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></IconBase>;
}

function getPageTitle(pathname) {
  const titles = {
    "/dashboard": "Dashboard",
    "/library": "Quiz Library",
    "/create": "Create Quiz",
    "/performance": "Performance",
    "/profile": "Profile",
    "/admin": "Admin",
    "/admin/users": "User Management",
    "/admin/subjects": "Subjects",
    "/admin/settings": "Platform Settings",
    "/admin/reports": "Reports",
    "/admin/research": "Research",
  };

  for (const [pattern, title] of Object.entries(titles)) {
    if (pathname === pattern || pathname.startsWith(pattern + "/")) {
      return title;
    }
  }

  return null;
}
