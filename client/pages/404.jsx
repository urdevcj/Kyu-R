import Link from "next/link";
import { ROUTES } from "../utils/constants";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--md-sys-color-surface)] text-center">
      <p className="font-display font-extrabold text-[clamp(5rem,15vw,10rem)] leading-none text-[var(--md-sys-color-primary)] opacity-20 select-none">
        404
      </p>

      <div className="-mt-4">
        <h1 className="font-display font-bold text-2xl text-[var(--md-sys-color-on-surface)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-xs mx-auto">
          The page you are looking for does not exist or may have been moved.
        </p>

        <Link
          href={ROUTES.DASHBOARD}
          className="mt-6 inline-flex items-center px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--md-sys-color-primary)] text-white text-sm font-medium hover:bg-[var(--md-sys-color-primary)] transition-colors touch-target"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

NotFoundPage.layout = "none";