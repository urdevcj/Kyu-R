import { cn } from "../../utils/cn";

export default function AuthLayout({ children, className }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg-subtle)] flex flex-col items-center justify-center px-4 py-12 safe-top safe-bottom">
      <div className="w-full max-w-sm sm:max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display font-extrabold text-3xl text-[var(--color-text)] tracking-tight">
            Kyu‑R
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Learn. Compete. Grow.
          </p>
        </div>

        <div
          className={cn(
            "w-full min-w-0 bg-[var(--color-bg)] rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-5 sm:p-8",
            className
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}