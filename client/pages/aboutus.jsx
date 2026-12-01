import Link from "next/link";
import Head from "next/head";
import { ROUTES } from "../utils/constants";

export default function AboutUsPage() {
  return (
    <>
      <Head>
        <title>About Kyu-R</title>
        <meta name="description" content="Learn more about Kyu-R." />
      </Head>

      <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-3 py-4 text-[var(--md-sys-color-on-surface)] sm:px-5 sm:py-5">
        <div className="w-full">
          <Link
            href={ROUTES.PROFILE_SETTINGS}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6M9 12h11" />
            </svg>
            Back to settings
          </Link>

          <header className="mt-5 sm:mt-6">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">About Kyu-R</h1>
          </header>

          <section aria-label="About Kyu-R content" className="mt-6 w-full">
            <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              About Kyu-R content will be added here.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}

AboutUsPage.layout = "none";
