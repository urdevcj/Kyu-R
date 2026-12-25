import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import KyuIcon from "../components/icons";
import { useRouter } from "next/router";
import { useAuthStore } from "../store";
import { ROUTES } from "../utils/constants";

export default function HomePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);
  const [redirectFailed, setRedirectFailed] = useState(false);

  useEffect(() => {
    if (!router.isReady || loading || !initialized) return undefined;
    let active = true;
    router.replace(user ? ROUTES.DASHBOARD : ROUTES.LOGIN).then((didRedirect) => {
      if (active && !didRedirect) setRedirectFailed(true);
    }).catch(() => {
      if (active) setRedirectFailed(true);
    });
    return () => { active = false; };
  }, [router.isReady, router, loading, initialized, user]);

  return (
    <>
      <Head><title>Kyu-R</title></Head>
      <main className="flex min-h-screen items-center justify-center bg-[var(--md-sys-color-surface)] px-4 text-[var(--md-sys-color-on-surface)]">
        {redirectFailed ? (
          <section role="alert" className="w-full max-w-md rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-6 text-center shadow-[var(--md-sys-elevation-level1)]">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]" aria-hidden="true"><KyuIcon name="error" className="size-6" /></span>
            <h1 className="mt-4 text-xl font-bold">Kyu-R didn’t open</h1>
            <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Choose where to continue, or try loading your Kyu-R page again.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={async () => {
                setRedirectFailed(false);
                try {
                  const didRedirect = await router.replace(user ? ROUTES.DASHBOARD : ROUTES.LOGIN);
                  if (!didRedirect) setRedirectFailed(true);
                } catch {
                  setRedirectFailed(true);
                }
              }} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)] px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">Try again</button>
              <Link href={user ? ROUTES.DASHBOARD : ROUTES.LOGIN} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">{user ? "Go to dashboard" : "Log in"}</Link>
            </div>
          </section>
        ) : (
          <p role="status" aria-live="polite" aria-busy={loading || !initialized} className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading Kyu-R…</p>
        )}
      </main>
    </>
  );
}
