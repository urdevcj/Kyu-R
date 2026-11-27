import Link from "next/link";
import { ROUTES } from "../utils/constants";

export default function ServerErrorPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--color-bg)] text-center">
      <p className="font-display font-extrabold text-[clamp(5rem,15vw,10rem)] leading-none text-[var(--color-incorrect)] opacity-20 select-none">
        500
      </p>

      <div className="-mt-4">
        <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)] max-w-xs mx-auto">
          An unexpected error occurred on our end. Please try again in a moment.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors touch-target"
          >
            Try again
          </button>

          <Link
            href={ROUTES.DASHBOARD}
            className="inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] border border-[var(--color-border)] text-[var(--color-text-muted)] text-sm font-medium hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] transition-colors touch-target"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

ServerErrorPage.layout = "none";