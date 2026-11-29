import { useRouter } from "next/router";
import Link from "next/link";
import { ROUTES } from "../../utils/constants";
import { cn } from "../../utils/cn";

export default function TopBar() {
  const router = useRouter();
  const settingsActive = router.pathname.startsWith(ROUTES.PROFILE_SETTINGS);

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-xl safe-top">
      <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-3 px-[clamp(1rem,2.5vw,2.5rem)]">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link href={ROUTES.DASHBOARD} className="shrink-0 font-display text-base font-extrabold tracking-tight text-[var(--color-text)] transition-colors hover:text-[var(--color-brand)] xl:hidden" aria-label="Kyu-R home">Kyu‑R</Link>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={ROUTES.PROFILE_SETTINGS}
            aria-label="Settings"
            title="Settings"
            aria-current={settingsActive ? "page" : undefined}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] shadow-sm transition-[transform,background-color,color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/35 hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
              settingsActive && "border-[var(--color-brand)]/40 bg-[var(--color-brand-light)] text-[var(--color-brand)]"
            )}
          >
            <SettingsIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8H16l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.8Z" transform="translate(-1 -1) scale(1.08)" />
    </svg>
  );
}
