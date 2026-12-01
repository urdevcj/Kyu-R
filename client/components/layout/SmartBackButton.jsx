import { useCallback } from "react";
import { useRouter } from "next/router";
import { getPreviousInAppRoute, getSmartFallback } from "../../utils/navigationHistory";
import { cn } from "../../utils/cn";

export default function SmartBackButton({ className, fallback }) {
  const router = useRouter();
  const previousRoute = getPreviousInAppRoute(router.asPath);
  const fallbackRoute = fallback ?? getSmartFallback(router.pathname);
  const destinationAvailable = Boolean(previousRoute || fallbackRoute);

  const handleBack = useCallback(() => {
    const previous = getPreviousInAppRoute(router.asPath);
    if (previous) {
      router.back();
      return;
    }

    const destination = fallback ?? getSmartFallback(router.pathname);
    if (destination && destination !== router.asPath) {
      router.replace(destination);
    }
  }, [fallback, router]);

  if (!destinationAvailable) return null;

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      title="Go back"
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-[background-color,color,transform] duration-200 hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)] active:scale-95 active:bg-[var(--md-sys-color-on-surface)]/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] motion-reduce:transition-none motion-reduce:active:scale-100",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
    </button>
  );
}
