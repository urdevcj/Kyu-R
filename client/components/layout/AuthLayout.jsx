import Link from "next/link";
import { cn } from "../../utils/cn";
import { ROUTES } from "../../utils/constants";

export default function AuthLayout({ children, className }) {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] safe-top safe-bottom">
      <div className="mx-auto grid min-h-screen min-h-[100dvh] w-full max-w-[100rem] grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <aside className="hidden min-h-full flex-col justify-between border-r border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-8 py-10 lg:flex xl:px-14 xl:py-12">
          <Link
            href={ROUTES.LOGIN}
            aria-label="Kyu-R home"
            className="inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-4"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] font-display text-lg font-extrabold text-[var(--md-sys-color-on-primary)]">
              K
            </span>
            <span className="font-display text-xl font-bold tracking-tight">Kyu-R</span>
          </Link>

          <div className="my-16 max-w-lg">
            <p className="mb-4 text-sm font-semibold text-[var(--md-sys-color-primary)]">
              Learn. Compete. Grow.
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)] xl:text-4xl">
              Make every practice session count.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-[var(--md-sys-color-on-surface-variant)]">
              Build quizzes, study at your own pace, and play learning games with your friends.
            </p>
            <div className="mt-8 h-px w-16 bg-[var(--md-sys-color-primary)]" />
          </div>

          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Your Kyu-R account keeps your learning activity together.
          </p>
        </aside>

        <section className="flex min-w-0 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:px-10 xl:px-16">
          <Link
            href={ROUTES.LOGIN}
            aria-label="Kyu-R home"
            className="mb-8 inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-4 lg:hidden"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] font-display text-lg font-extrabold text-[var(--md-sys-color-on-primary)]">
              K
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">
              Kyu-R
            </span>
          </Link>

          <div className="w-full max-w-md">
            <div
              className={cn(
                "w-full min-w-0 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-5 shadow-sm sm:p-8 lg:p-9",
                className
              )}
            >
              {children}
            </div>
            <p className="mt-6 px-2 text-center text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              By continuing, you agree to use Kyu-R responsibly and respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
