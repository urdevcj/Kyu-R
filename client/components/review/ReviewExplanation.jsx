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

export default function ReviewExplanation({ explanation, className }) {
  if (!explanation?.trim()) return null;

  return (
    <div
      role="note"
      aria-label="Explanation"
      className={cn(
        "flex gap-3 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3",
        "dark:border-brand/15 dark:bg-brand/10",
        className
      )}
    >
      <span className="text-brand">{INFO_ICON}</span>

      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand dark:text-brand/80">
          Explanation
        </span>
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {explanation}
        </p>
      </div>
    </div>
  );
}