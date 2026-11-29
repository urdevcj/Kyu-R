import Link from "next/link";
import { useRouter } from "next/router";
import AdminNavigation from "../components/layout/AdminLayout";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isOverview = router.pathname === ROUTES.ADMIN;

  return (
    <div className="min-h-screen min-w-0 bg-[var(--color-bg)] text-[var(--color-text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur-xl safe-top">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-4 px-[clamp(1rem,3vw,2.5rem)]">
          <Link href={ROUTES.ADMIN} className="flex min-w-0 items-center gap-3" aria-label="Kyu-R Admin overview">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand)] font-display text-base font-extrabold text-white shadow-sm">K</span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold tracking-tight">Kyu-R</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-subtle)]">Admin workspace</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-44 truncate text-xs font-semibold text-[var(--color-text)]">{user?.displayName ?? "Administrator"}</p>
              <p className="text-[10px] text-[var(--color-text-subtle)]">Administrator</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-brand-light)] text-sm font-bold text-[var(--color-brand)]" aria-hidden="true">
              {user?.displayName?.[0]?.toUpperCase() ?? "A"}
            </div>
            <Link href={ROUTES.DASHBOARD} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-brand)]/40 hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] sm:px-4 sm:text-sm">
              <span aria-hidden="true">↗</span>
              <span>Back to app</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] px-[clamp(1rem,3vw,2.5rem)] pb-12 pt-6 sm:pt-8">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-brand)]">CONTROL CENTER</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">{isOverview ? "Administration" : "Admin workspace"}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">Manage Kyu-R platform operations, content, access, and community.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Admin access
            </span>
          </div>
        </div>
        <AdminNavigation>{children}</AdminNavigation>
      </main>
      <footer className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-1 px-[clamp(1rem,3vw,2.5rem)] py-5 text-[11px] text-[var(--color-text-subtle)] sm:flex-row sm:items-center sm:justify-between">
          <span>Kyu-R Administration</span><span>Platform management workspace</span>
        </div>
      </footer>
    </div>
  );
}
