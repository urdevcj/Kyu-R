import Head from "next/head";
import Link from "next/link";
import { ROUTES } from "../utils/constants";

export default function ServerErrorPage() {
  return (
    <>
      <Head><title>Something went wrong · Kyu-R</title><meta name="robots" content="noindex" /></Head>
      <main className="kyu-error-page min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--md-sys-color-surface)] text-center">
      <p aria-hidden="true" className="font-display font-extrabold text-[clamp(5rem,15vw,10rem)] leading-none text-[var(--md-sys-color-error)] opacity-20 select-none">
        500
      </p>

      <div className="-mt-4">
        <h1 className="font-display font-bold text-2xl text-[var(--md-sys-color-on-surface)]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-xs mx-auto">
          Something went wrong. Please try again.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-sm font-medium hover:brightness-105 active:brightness-95 transition-[filter] touch-target"
          >
            Try again
          </button>

          <Link
            href={ROUTES.DASHBOARD}
            className="inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] text-sm font-medium hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] transition-colors touch-target"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
      </main>
    </>
  );
}

ServerErrorPage.layout = "none";