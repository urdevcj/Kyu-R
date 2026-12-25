import Head from "next/head";
import Link from "next/link";
import { ROUTES } from "../utils/constants";

export default function NotFoundPage() {
  return (
    <>
      <Head><title>Page not found · Kyu-R</title><meta name="robots" content="noindex" /></Head>
      <main className="kyu-error-page min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--kyu-card)] text-center">
      <p aria-hidden="true" className="font-display font-extrabold text-[clamp(5rem,15vw,10rem)] leading-none text-[var(--kyu-purple)] opacity-20 select-none">
        404
      </p>

      <div className="-mt-4">
        <h1 className="font-display font-bold text-2xl text-[var(--kyu-ink)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--kyu-muted)] max-w-xs mx-auto">
          This page doesn't exist or was moved.
        </p>

        <Link
          href={ROUTES.DASHBOARD}
          className="mt-6 inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--kyu-purple)] text-[#fff] text-sm font-medium hover:brightness-105 active:brightness-95 transition-[filter] touch-target"
        >
          Back to Dashboard
        </Link>
      </div>
      </main>
    </>
  );
}

NotFoundPage.layout = "none";