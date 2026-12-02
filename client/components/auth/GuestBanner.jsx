import { useState } from "react";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

export default function GuestBanner({ className }) {
  const { user } = useAuthStore();
  const [dismissed, setDismissed] = useState(false);

  // Only shown to unauthenticated users who haven't dismissed it yet.
  if (user || dismissed) return null;

  return (
    <div
      role="banner"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-warning)]/25 bg-[var(--md-sys-color-warning-container)] px-4 py-3 shadow-sm",
        className
      )}
    >
      <p className="text-sm text-[var(--md-sys-color-on-warning-container)]">
        You're browsing as a guest. Create an account to save your progress
        and join multiplayer sessions.
      </p>

      <div className="flex shrink-0 items-center gap-2">
        <Link href={ROUTES.REGISTER}>
          <Button variant="primary" size="sm">
            Sign up
          </Button>
        </Link>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className={cn(
            "rounded-lg p-2 text-[var(--md-sys-color-warning)] transition-colors",
            "hover:bg-[var(--md-sys-color-warning)]/10 hover:text-[var(--md-sys-color-on-warning-container)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-warning)]",
            ""
          )}
        >
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>
    </div>
  );
}