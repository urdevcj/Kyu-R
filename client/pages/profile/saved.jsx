import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import KyuIcon from "@/components/icons";

export default function RemovedSavedQuizzesPage() {
  const router = useRouter();
  const [redirectFailed, setRedirectFailed] = useState(false);

  useEffect(() => {
    if (!router.isReady) return undefined;
    let active = true;
    router.replace(ROUTES.PROFILE).then((didRedirect) => {
      if (active && !didRedirect) setRedirectFailed(true);
    }).catch(() => {
      if (active) setRedirectFailed(true);
    });
    return () => { active = false; };
  }, [router]);

  if (!redirectFailed) {
    return (
      <p className="sr-only" role="status">
        Saved quizzes are no longer available. Redirecting to your profile.
      </p>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl items-center justify-center py-10">
      <section role="alert" className="w-full rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-6 text-center shadow-[var(--md-sys-elevation-level1)] sm:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
          <KyuIcon name="bookmark" className="size-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-[var(--md-sys-color-on-surface)]">Saved quizzes have moved</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Saved quizzes are no longer available here. You can return to your profile.</p>
        <Link href={ROUTES.PROFILE} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">
          <KyuIcon name="person" className="size-4" /> Go to profile
        </Link>
      </section>
    </main>
  );
}

RemovedSavedQuizzesPage.layout = "main";
