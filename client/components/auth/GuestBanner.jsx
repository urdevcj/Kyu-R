import { useState } from "react";
import KyuIcon from "@/components/icons";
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
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--kyu-warning)]/25 bg-[#fff4d8] px-4 py-3 shadow-sm",
        className
      )}
    >
      <p className="text-sm text-[#704900]">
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
            "rounded-lg p-2 text-[var(--kyu-warning)] transition-colors",
            "hover:bg-[var(--kyu-warning)]/10 hover:text-[#704900]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-warning)]",
            ""
          )}
        >
          <KyuIcon name="close" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}