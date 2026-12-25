import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { KyuIcon } from "../icons";

const primary = [
  { label: "Home", href: ROUTES.DASHBOARD, icon: "home" },
  { label: "Library", href: ROUTES.LIBRARY, icon: "openBook" },
  { label: "Rooms", href: ROUTES.ROOM_CREATE, icon: "trophy" },
];

export default function MobileNav() {
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const isAdmin = useAuthStore((state) => state.isAdmin());
  useEffect(() => setMoreOpen(false), [router.asPath]);
  const isActive = (href) => {
    if (href === ROUTES.ROOM_CREATE) return router.pathname.startsWith("/room/");
    if (href === ROUTES.PROFILE) return [ROUTES.PROFILE, ROUTES.PROFILE_HISTORY, ROUTES.PROFILE_SETTINGS, ROUTES.PROFILE_SAVED].includes(router.pathname);
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };
  const moreActive = [ROUTES.PERFORMANCE, ROUTES.PROFILE, ROUTES.NOTIFICATIONS, ROUTES.ANNOUNCEMENTS, ROUTES.LEADERBOARD, ROUTES.ADMIN].some(isActive);
  const moreItems = [
    { label: "Progress", href: ROUTES.PERFORMANCE, icon: "performance" },
    { label: "Account", href: ROUTES.PROFILE, icon: "user" },
    { label: "Notifications", href: ROUTES.NOTIFICATIONS, icon: "bell" },
    { label: "Announcements", href: ROUTES.ANNOUNCEMENTS, icon: "megaphone" },
    { label: "Leaderboard", href: ROUTES.LEADERBOARD, icon: "trophy" },
    ...(isAdmin ? [{ label: "Admin", href: ROUTES.ADMIN, icon: "shield" }] : []),
  ];
  return (
    <div className="kyu-mobile-nav-wrap md:hidden">
      {moreOpen && <button type="button" className="fixed inset-0 z-40 bg-slate-950/20" aria-label="Close More menu" onClick={() => setMoreOpen(false)} />}
      {moreOpen && (
        <div id="kyu-mobile-more" className="absolute bottom-[calc(100%+.5rem)] right-3 z-50 w-56 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-2 shadow-xl">
          {moreItems.map((item) => (
            <Link key={item.href} href={item.href} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${isActive(item.href) ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "text-[var(--kyu-ink)] hover:bg-[var(--color-bg-muted)]"}`}>
              <KyuIcon name={item.icon} className="h-5 w-5" />{item.label}
            </Link>
          ))}
        </div>
      )}
      <nav aria-label="Primary navigation" className="relative z-50 grid grid-cols-4 gap-1">
        {primary.map((item) => {
          const active = isActive(item.href);
          return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[0.68rem] font-bold ${active ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "text-[var(--kyu-muted)]"}`}>
            <KyuIcon name={item.icon} className="h-5 w-5" /><span>{item.label}</span>
          </Link>;
        })}
        <button type="button" aria-expanded={moreOpen} aria-controls="kyu-mobile-more" onClick={() => setMoreOpen((open) => !open)} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[0.68rem] font-bold ${moreOpen || moreActive ? "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "text-[var(--kyu-muted)]"}`}>
          <KyuIcon name="user" className="h-5 w-5" /><span>More</span>
        </button>
      </nav>
    </div>
  );
}
