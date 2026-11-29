import Link from "next/link";
import { cn } from "../../utils/cn";
import { ROUTES } from "../../utils/constants";

export default function AuthLayout({ children, className }) {
  return (
    <main className="relative min-h-screen min-h-[100dvh] overflow-x-hidden bg-[var(--color-bg-subtle)] safe-top safe-bottom">
      <div className="mx-auto grid min-h-screen min-h-[100dvh] w-full max-w-[100rem] grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
        <section className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-brand-gradient px-10 py-12 text-white lg:flex xl:px-16 xl:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border-[56px] border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-28 h-[28rem] w-[28rem] rounded-full border-[72px] border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute right-16 top-[38%] h-24 w-24 rotate-12 rounded-3xl border border-white/15 bg-white/5" />

          <Link href={ROUTES.LOGIN} className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--color-brand)]">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg font-black text-[var(--color-brand)] shadow-lg">K</span>
            <span className="font-display text-2xl font-extrabold tracking-tight">Kyu-R</span>
          </Link>

          <div className="relative z-10 my-16 max-w-xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-white/70">Your learning space</p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-5xl">
              Learn smarter.
              <br />
              Play together.
              <br />
              Grow further.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/80 xl:text-lg">
              Create quizzes, practice at your own pace, and challenge your friends on Kyu-R.
            </p>
            <div className="mt-10 flex flex-wrap gap-2 text-xs font-semibold text-white/90">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">Learn</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">Compete</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">Grow</span>
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/60">Kyu-R · Learn. Compete. Grow.</p>
        </section>

        <section className="flex min-w-0 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:px-10 xl:px-16">
          <div className="mb-7 flex w-full max-w-md items-center justify-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-base font-black text-white shadow-md">K</span>
            <span className="font-display text-2xl font-extrabold tracking-tight text-[var(--color-text)]">Kyu-R</span>
          </div>

          <div className="w-full max-w-md">
            <div
              className={cn(
                "w-full min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5 shadow-[0_1.125rem_3.75rem_rgb(31_24_67/0.09)] sm:rounded-3xl sm:p-8 lg:p-9",
                className
              )}
            >
              {children}
            </div>
            <p className="mt-6 px-2 text-center text-xs leading-5 text-[var(--color-text-subtle)]">
              By continuing, you agree to use Kyu-R responsibly and respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
