import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const UP_ICON = <KyuIcon name="chevronDown" className="h-3.5 w-3.5 rotate-180" />;

const DOWN_ICON = <KyuIcon name="chevronDown" className="h-3.5 w-3.5" />;

export default function QuestionReorderHandle({
  index,
  total,
  onReorder,
  disabled = false,
}) {
  const isFirst = index === 0;
  const isLast = index === total - 1;

  function handleMove(direction) {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    onReorder(index, targetIndex);
  }

  return (
    <div
      role="group"
      aria-label={`Reorder question ${index + 1}`}
      className="flex flex-col items-center gap-0.5 pt-2"
    >
      <button
        type="button"
        onClick={() => handleMove("up")}
        disabled={disabled || isFirst}
        aria-label={`Move question ${index + 1} up`}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded transition-colors",
          "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
          (disabled || isFirst) && "cursor-not-allowed opacity-30"
        )}
      >
        {UP_ICON}
      </button>

      <button
        type="button"
        onClick={() => handleMove("down")}
        disabled={disabled || isLast}
        aria-label={`Move question ${index + 1} down`}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded transition-colors",
          "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
          (disabled || isLast) && "cursor-not-allowed opacity-30"
        )}
      >
        {DOWN_ICON}
      </button>
    </div>
  );
}