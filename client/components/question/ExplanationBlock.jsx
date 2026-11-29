import { cn } from "@/utils/cn";

const INFO_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0 mt-0.5"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9z"
      clipRule="evenodd"
    />
  </svg>
);

export default function ExplanationBlock({ explanation, className }) {
  if (!explanation?.trim()) return null;

  return (
    <div
      role="note"
      aria-label="Explanation"
      className={cn(
        "flex gap-3 rounded-2xl border border-fuchsia-200/80 bg-gradient-to-br from-pink-50/80 via-fuchsia-50/60 to-violet-50/70 px-4 py-3.5 shadow-[0_1px_3px_rgb(192_38_211/0.04)]",
        "dark:border-fuchsia-400/20 dark:from-pink-500/[0.08] dark:via-fuchsia-500/[0.07] dark:to-violet-500/[0.08]",
        className
      )}
    >
      <span className="text-fuchsia-600 dark:text-fuchsia-300">{INFO_ICON}</span>

      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wide text-fuchsia-700 dark:text-fuchsia-300">
          Explanation
        </span>
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {explanation}
        </p>
      </div>
    </div>
  );
}