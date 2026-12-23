import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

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
      <span className="text-brand"><KyuIcon name="info" className="mt-0.5 h-4 w-4 shrink-0" /></span>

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