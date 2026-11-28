import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuthStore } from '../../store';
import { useModal } from '../../hooks/useModal';
import { logout } from '../../services/auth.service';
import { ROUTES } from '../../utils/constants';
import { cn } from '../../utils/cn';

export default function TopBar() {
  const router = useRouter();
  const { user, highestRole, clear } = useAuthStore();
  const { openModal } = useModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pageTitle = getPageTitle(router.pathname);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      clear();
      router.push(ROUTES.LOGIN);
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] bg-[var(--color-bg)] border-b border-[var(--color-border)] safe-top">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-base text-[var(--color-text)] lg:hidden">
            Kyu‑R
          </span>
          {pageTitle && (
            <h1 className="hidden lg:block font-display font-bold text-lg text-[var(--color-text)]">
              {pageTitle}
            </h1>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal('quickJoin')}
            className={cn(
              'hidden sm:flex items-center gap-2 px-4 py-2 rounded-[var(--radius-btn)] text-sm font-medium transition-colors touch-target',
              'bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)]'
            )}
          >
            Quick Join
          </button>

          <Link
            href={ROUTES.ROOM_CREATE}
            className={cn(
              'hidden sm:flex items-center gap-2 px-4 py-2 rounded-[var(--radius-btn)] text-sm font-medium transition-colors touch-target',
              'border border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]'
            )}
          >
            Host Game
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full bg-[var(--color-brand-light)] flex items-center justify-center text-sm font-bold text-[var(--color-brand)] touch-target transition-colors hover:bg-[var(--color-brand)] hover:text-white"
              aria-label="Open user menu"
              aria-expanded={menuOpen}
            >
              {user?.displayName?.[0]?.toUpperCase() ?? '?'}
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-[var(--z-dropdown)]"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-48 z-[var(--z-dropdown)] bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden animate-fade-in">
                  <div className="px-4 py-3 border-b border-[var(--color-border)]">
                    <p className="text-sm font-medium text-[var(--color-text)] truncate">
                      {user?.displayName ?? 'Player'}
                    </p>
                    <p className="text-xs text-[var(--color-text-subtle)] truncate">
                      {highestRole}
                    </p>
                  </div>

                  <nav className="py-1">
                    <TopBarLink href={ROUTES.PROFILE} onClick={() => setMenuOpen(false)}>
                      Profile
                    </TopBarLink>
                    <TopBarLink href={ROUTES.PROFILE_SETTINGS} onClick={() => setMenuOpen(false)}>
                      Settings
                    </TopBarLink>
                    <TopBarLink href={ROUTES.PROFILE_HISTORY} onClick={() => setMenuOpen(false)}>
                      Quiz History
                    </TopBarLink>
                  </nav>

                  <div className="border-t border-[var(--color-border)] py-1">
                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="w-full text-left px-4 py-2 text-sm text-[var(--color-error)] hover:bg-[var(--color-bg-muted)] transition-colors disabled:opacity-50"
                    >
                      {loggingOut ? 'Signing out…' : 'Sign out'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function TopBarLink({ href, onClick, children }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block px-4 py-2 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] transition-colors"
    >
      {children}
    </Link>
  );
}

function getPageTitle(pathname) {
  const titles = {
    '/dashboard':        'Dashboard',
    '/library':          'Quiz Library',
    '/create':           'Create Quiz',
    '/performance':      'Performance',
    '/profile':          'Profile',
    '/admin':            'Admin',
    '/admin/users':      'User Management',
    '/admin/subjects':   'Subjects',
    '/admin/settings':   'Platform Settings',
    '/admin/reports':    'Reports',
    '/admin/research':   'Research',
  };

  for (const [pattern, title] of Object.entries(titles)) {
    if (pathname === pattern || pathname.startsWith(pattern + '/')) {
      return title;
    }
  }

  return null;
}