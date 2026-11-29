import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthStore } from "../store";
import { ROUTES, APP_NAME, APP_TAGLINE } from "../utils/constants";

const features = [
  {
    number: "01",
    title: "Build your practice",
    description: "Create quizzes and organize what you want to learn.",
  },
  {
    number: "02",
    title: "Learn at your pace",
    description: "Review questions, track progress, and improve over time.",
  },
  {
    number: "03",
    title: "Play together",
    description: "Join learning games and challenge your friends.",
  },
];

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] font-display text-lg font-extrabold text-[var(--md-sys-color-on-primary)]"
    >
      K
    </span>
  );
}

export default function HomePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);

  useEffect(() => {
    if (!router.isReady || loading || !initialized || !user) return;
    router.replace(ROUTES.DASHBOARD);
  }, [router.isReady, router, loading, initialized, user]);

  if (loading || !initialized) {
    return (
      <main
        className="flex min-h-screen min-h-[100dvh] items-center justify-center bg-[var(--md-sys-color-surface)] px-6 text-[var(--md-sys-color-on-surface-variant)]"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="flex items-center gap-3">
          <BrandMark />
          <span className="text-sm font-medium">Preparing {APP_NAME}...</span>
        </div>
      </main>
    );
  }

  if (user) {
    return (
      <main className="flex min-h-screen min-h-[100dvh] items-center justify-center bg-[var(--md-sys-color-surface)]">
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Taking you to your dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen min-h-[100dvh] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]">
      <div className="mx-auto flex min-h-screen min-h-[100dvh] w-full max-w-[88rem] flex-col px-5 py-5 sm:px-8 sm:py-7 lg:px-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href={ROUTES.HOME}
            aria-label={APP_NAME + " home"}
            className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-4"
          >
            <BrandMark />
            <span className="font-display text-xl font-bold tracking-tight">{APP_NAME}</span>
          </Link>

          <Link
            href={ROUTES.LOGIN}
            className="inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            Sign in
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.75fr)] lg:gap-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--md-sys-color-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--md-sys-color-primary)]" />
              {APP_TAGLINE}
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-5xl lg:text-6xl">
              Make learning
              <span className="block text-[var(--md-sys-color-primary)]">something you do.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-lg sm:leading-8">
              Practice with quizzes, keep track of what you know, and turn study sessions into friendly challenges.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={ROUTES.REGISTER}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-7 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-sm transition-[background-color,box-shadow] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
              >
                Create your account
              </Link>
              <Link
                href={ROUTES.LOGIN}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] px-7 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
              >
                I already have an account
              </Link>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              New here? Create an account to get started. It only takes a moment.
            </p>
          </div>

          <div className="w-full max-w-xl justify-self-center lg:justify-self-end">
            <div className="overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--md-sys-color-outline-variant)] px-5 py-4 sm:px-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">
                    A place to
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">Learn your way</h2>
                </div>
                <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--md-sys-color-on-secondary-container)]">
                  Kyu-R
                </span>
              </div>

              <div className="divide-y divide-[var(--md-sys-color-outline-variant)]">
                {features.map((feature) => (
                  <div key={feature.number} className="flex gap-4 px-5 py-5 sm:px-6 sm:py-6">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-xs font-bold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">
                      {feature.number}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-[var(--md-sys-color-on-surface-variant)] lg:text-right">
              Start with one quiz. Build from there.
            </p>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-5 text-xs text-[var(--md-sys-color-on-surface-variant)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {APP_NAME}</span>
          <span>Learn. Compete. Grow.</span>
        </footer>
      </div>
    </main>
  );
}

HomePage.layout = "none";
