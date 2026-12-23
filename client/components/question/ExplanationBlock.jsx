import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const INFO_ICON = <KyuIcon name="info" className="mt-0.5 h-4 w-4 shrink-0" />;

export default function ExplanationBlock({ explanation, className }) {
  if (!explanation?.trim()) return null;

  return (
    <div
      role="note"
      aria-label="Explanation"
      className={cn(
        "flex gap-3 rounded-2xl border border-[var(--color-brand)]/20 bg-[var(--color-brand-light)] px-4 py-3.5 shadow-[0_0.0625rem_0.1875rem_rgb(192_38_211/0.04)]",
        "dark:border-[var(--color-brand)]/25",
        className
      )}
    >
      <span className="text-[var(--color-brand)]">{INFO_ICON}</span>

      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand)]">
          Explanation
        </span>
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {explanation}
        </p>
      </div>
    </div>
  );
}